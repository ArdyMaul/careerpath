-- =============================================================================
-- Career Path Decision Support System (DSS) - PostgreSQL Initial Schema
-- Author: Lead Full-Stack Engineer & Security Architect
-- Description: DDL for Users, Academic Transcripts, Career Profiles,
--              AHP Matrix Weights, and Recommendation Logs.
-- =============================================================================

-- Enable UUID extension for cryptographically strong primary keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- -----------------------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('STUDENT', 'ACADEMIC_ADVISOR', 'ADMIN');
CREATE TYPE course_category AS ENUM (
    'CORE_COMPUTING',
    'MATHEMATICS_STATISTICS',
    'SOFTWARE_ENGINEERING',
    'DATA_SCIENCE_AI',
    'NETWORK_SECURITY',
    'GENERAL_ELECTIVE'
);
CREATE TYPE letter_grade_enum AS ENUM ('A', 'AB', 'B', 'BC', 'C', 'D', 'E');

-- -----------------------------------------------------------------------------
-- 2. USERS & AUTHENTICATION TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id VARCHAR(30) UNIQUE, -- NIM (Student Identification Number)
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'STUDENT',
    department VARCHAR(100) DEFAULT 'Informatics / Computer Science',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_student_id ON users(student_id);

-- -----------------------------------------------------------------------------
-- 3. STUDENT INTEREST & SKILL PROFILES (For NLP / Content-Based Filtering)
-- -----------------------------------------------------------------------------
CREATE TABLE student_interest_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    interest_narrative TEXT NOT NULL,      -- Free-form narrative input by student
    career_aspirations TEXT NOT NULL,      -- Aspired job roles or domains
    self_reported_skills TEXT[] NOT NULL DEFAULT '{}', -- E.g., ['Python', 'Docker', 'PyTorch']
    preferred_industry VARCHAR(100),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_interest_user_id ON student_interest_profiles(user_id);
-- GIN index for fast search inside text arrays
CREATE INDEX idx_interest_skills_gin ON student_interest_profiles USING GIN (self_reported_skills);

-- -----------------------------------------------------------------------------
-- 4. CURRICULUM COURSES & ACADEMIC TRANSCRIPTS
-- -----------------------------------------------------------------------------
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_code VARCHAR(20) UNIQUE NOT NULL, -- E.g., 'CS2010', 'IF3150'
    name VARCHAR(200) NOT NULL,
    credits INT NOT NULL CHECK (credits > 0 AND credits <= 10),
    category course_category NOT NULL,
    syllabus_keywords TEXT[] NOT NULL DEFAULT '{}', -- E.g., ['matrix algebra', 'regression']
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_courses_category ON courses(category);
CREATE INDEX idx_courses_keywords_gin ON courses USING GIN (syllabus_keywords);

CREATE TABLE student_transcripts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cumulative_gpa NUMERIC(3, 2) NOT NULL CHECK (cumulative_gpa >= 0.00 AND cumulative_gpa <= 4.00),
    total_credits_earned INT NOT NULL CHECK (total_credits_earned >= 0),
    current_semester INT NOT NULL CHECK (current_semester >= 1 AND current_semester <= 14),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_user_transcript UNIQUE (user_id)
);

CREATE TABLE transcript_course_grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transcript_id UUID NOT NULL REFERENCES student_transcripts(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    letter_grade letter_grade_enum NOT NULL,
    grade_point NUMERIC(3, 2) NOT NULL CHECK (grade_point >= 0.00 AND grade_point <= 4.00),
    semester_taken INT NOT NULL CHECK (semester_taken >= 1 AND semester_taken <= 14),
    is_retake BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_transcript_course UNIQUE (transcript_id, course_id)
);

CREATE INDEX idx_tc_grades_transcript_id ON transcript_course_grades(transcript_id);
CREATE INDEX idx_tc_grades_course_id ON transcript_course_grades(course_id);

-- -----------------------------------------------------------------------------
-- 5. CAREER PROFILES (Target Domains)
-- -----------------------------------------------------------------------------
CREATE TABLE career_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(150) UNIQUE NOT NULL,    -- E.g., 'Data Scientist / Machine Learning Engineer'
    slug VARCHAR(150) UNIQUE NOT NULL,     -- E.g., 'data-scientist-ml-engineer'
    description TEXT NOT NULL,
    domain_tags TEXT[] NOT NULL DEFAULT '{}',
    required_competencies TEXT[] NOT NULL DEFAULT '{}',
    target_corpus TEXT NOT NULL,           -- Consolidated text corpus for TF-IDF Cosine Matching
    minimum_gpa NUMERIC(3, 2) NOT NULL DEFAULT 3.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_career_slug ON career_profiles(slug);
CREATE INDEX idx_career_domain_tags_gin ON career_profiles USING GIN (domain_tags);

-- -----------------------------------------------------------------------------
-- 6. AHP (ANALYTIC HIERARCHY PROCESS) CRITERIA & WEIGHT CONFIGURATIONS
-- -----------------------------------------------------------------------------
CREATE TABLE ahp_criteria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,      -- E.g., 'CORE_GPA', 'DATA_AI_GPA', 'MATH_GPA', 'OVERALL_GPA'
    name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Maps which courses contribute to which AHP evaluation criteria
CREATE TABLE course_ahp_criteria_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    criteria_id UUID NOT NULL REFERENCES ahp_criteria(id) ON DELETE CASCADE,
    weight_multiplier NUMERIC(3, 2) NOT NULL DEFAULT 1.00 CHECK (weight_multiplier > 0),
    CONSTRAINT uq_course_criteria UNIQUE (course_id, criteria_id)
);

-- Pairwise Comparison Matrices & Calculated Weights per Career Profile
CREATE TABLE career_ahp_matrices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    career_profile_id UUID NOT NULL REFERENCES career_profiles(id) ON DELETE CASCADE,
    version INT NOT NULL DEFAULT 1,
    matrix_size INT NOT NULL CHECK (matrix_size >= 2),
    criteria_order JSONB NOT NULL,         -- Array of criteria codes matching matrix rows/cols
    pairwise_matrix JSONB NOT NULL,        -- 2D Array [ [1, 3, 5], [0.333, 1, 3], ... ]
    calculated_weights JSONB NOT NULL,     -- E.g., {"CORE_GPA": 0.54, "MATH_GPA": 0.30, ...}
    lambda_max NUMERIC(8, 4) NOT NULL,
    consistency_index NUMERIC(8, 4) NOT NULL, -- CI = (lambda_max - n) / (n - 1)
    consistency_ratio NUMERIC(8, 4) NOT NULL, -- CR = CI / RI
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- Security & Mathematical Integrity: Reject any matrix that fails Saaty's consistency test!
    CONSTRAINT chk_ahp_consistency_ratio CHECK (consistency_ratio < 0.1000)
);

CREATE INDEX idx_ahp_career_active ON career_ahp_matrices(career_profile_id, is_active);

-- -----------------------------------------------------------------------------
-- 7. RECOMMENDATION OUTPUT & EXPLAINABILITY (XAI) AUDIT LOG
-- -----------------------------------------------------------------------------
CREATE TABLE recommendation_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    career_profile_id UUID NOT NULL REFERENCES career_profiles(id) ON DELETE RESTRICT,
    cosine_similarity_score NUMERIC(5, 4) NOT NULL CHECK (cosine_similarity_score >= 0.0000 AND cosine_similarity_score <= 1.0000),
    ahp_readiness_score NUMERIC(5, 4) NOT NULL CHECK (ahp_readiness_score >= 0.0000 AND ahp_readiness_score <= 1.0000),
    hybrid_score NUMERIC(5, 4) NOT NULL CHECK (hybrid_score >= 0.0000 AND hybrid_score <= 1.0000),
    alpha_nlp_weight NUMERIC(3, 2) NOT NULL DEFAULT 0.50, -- Weight for Cosine Similarity
    beta_ahp_weight NUMERIC(3, 2) NOT NULL DEFAULT 0.50,  -- Weight for Academic AHP
    ranking_position INT NOT NULL CHECK (ranking_position >= 1),
    xai_breakdown JSONB NOT NULL,          -- Detailed explainability payload: matched keywords, criteria scores, transcript gaps
    session_id UUID NOT NULL DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rec_user_session ON recommendation_results(user_id, session_id);
CREATE INDEX idx_rec_career ON recommendation_results(career_profile_id);
