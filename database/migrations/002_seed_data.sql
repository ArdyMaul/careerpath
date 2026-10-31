-- =============================================================================
-- Career Path Decision Support System (DSS) - Seed Data
-- =============================================================================

-- 1. AHP Criteria
INSERT INTO ahp_criteria (id, code, name, description) VALUES
('c1000000-0000-0000-0000-000000000001', 'CORE_COMPUTING', 'Core Computing & Algorithms', 'Algorithms, Data Structures, and Software Fundamentals'),
('c1000000-0000-0000-0000-000000000002', 'MATH_STATS', 'Mathematics & Statistics', 'Calculus, Linear Algebra, Probability, and Discrete Math'),
('c1000000-0000-0000-0000-000000000003', 'DOMAIN_SPECIALTY', 'Domain Specific Competencies', 'Specialization subjects (e.g. AI/ML, Cloud Architecture, Security)'),
('c1000000-0000-0000-0000-000000000004', 'CUMULATIVE_GPA', 'Cumulative Academic Standing', 'Overall transcript performance indicator')
ON CONFLICT (code) DO NOTHING;

-- 2. Representative Courses
INSERT INTO courses (id, course_code, name, credits, category, syllabus_keywords, description) VALUES
('b1000000-0000-0000-0000-000000000001', 'CS101', 'Data Structures & Algorithms', 4, 'CORE_COMPUTING', ARRAY['algorithms', 'trees', 'graphs', 'complexity', 'sorting'], 'Core data structures and analysis of algorithms'),
('b1000000-0000-0000-0000-000000000002', 'CS102', 'Database Systems', 3, 'CORE_COMPUTING', ARRAY['sql', 'relational', 'indexing', 'transactions', 'normalization'], 'Relational database design and queries'),
('b1000000-0000-0000-0000-000000000003', 'MA201', 'Linear Algebra & Matrices', 3, 'MATHEMATICS_STATISTICS', ARRAY['vectors', 'matrices', 'eigenvalues', 'transformations', 'linear systems'], 'Vector spaces, matrix operations, and eigenvalues'),
('b1000000-0000-0000-0000-000000000004', 'MA202', 'Probability and Statistics', 3, 'MATHEMATICS_STATISTICS', ARRAY['probability', 'distributions', 'hypothesis testing', 'bayes', 'regression'], 'Inferential statistics and probabilistic models'),
('b1000000-0000-0000-0000-000000000005', 'AI301', 'Machine Learning & Pattern Recognition', 3, 'DATA_SCIENCE_AI', ARRAY['supervised learning', 'deep learning', 'scikit-learn', 'neural networks', 'gradient descent'], 'Supervised and unsupervised ML models'),
('b1000000-0000-0000-0000-000000000006', 'SE302', 'Cloud Computing & DevOps', 3, 'SOFTWARE_ENGINEERING', ARRAY['docker', 'kubernetes', 'ci/cd', 'microservices', 'aws', 'linux'], 'Containerization, orchestration, and infrastructure as code'),
('b1000000-0000-0000-0000-000000000007', 'SEC303', 'Information Security & Cryptography', 3, 'NETWORK_SECURITY', ARRAY['cryptography', 'penetration testing', 'network security', 'owasp', 'vulnerabilities'], 'Security protocols, attack vectors, and defense')
ON CONFLICT (course_code) DO NOTHING;

-- 3. Career Profiles with TF-IDF Keyword Corpus
INSERT INTO career_profiles (id, title, slug, description, domain_tags, required_competencies, target_corpus, minimum_gpa) VALUES
(
    'a1000000-0000-0000-0000-000000000001',
    'Data Scientist / AI Engineer',
    'data-scientist-ai-engineer',
    'Analyzes complex datasets, builds predictive models using machine learning and deep learning, and deploys intelligent systems.',
    ARRAY['Machine Learning', 'Data Science', 'Artificial Intelligence', 'Statistics'],
    ARRAY['Python', 'PyTorch', 'Pandas', 'Linear Algebra', 'SQL', 'NLP'],
    'machine learning data science artificial intelligence python pytorch deep learning statistics neural networks pandas scikit-learn data mining predictive modeling nlp big data sql regression clustering feature engineering mathematical optimization',
    3.20
),
(
    'a1000000-0000-0000-0000-000000000002',
    'Cloud DevOps & Systems Architect',
    'cloud-devops-systems-architect',
    'Designs and maintains resilient scalable infrastructure, CI/CD pipelines, container orchestration, and automated deployment architectures.',
    ARRAY['Cloud Computing', 'DevOps', 'Distributed Systems', 'Site Reliability'],
    ARRAY['Docker', 'Kubernetes', 'Linux', 'Terraform', 'CI/CD', 'AWS/GCP'],
    'cloud computing devops infrastructure docker kubernetes microservices terraform aws gcp linux networking automation ci/cd pipeline gitlab bash scripting monitoring prometheus grafana high availability reliability',
    3.00
),
(
    'a1000000-0000-0000-0000-000000000003',
    'Full-Stack Software Engineer',
    'full-stack-software-engineer',
    'Develops end-to-end web applications, microservices backends, responsive user interfaces, and robust REST/GraphQL APIs.',
    ARRAY['Software Engineering', 'Web Development', 'System Design'],
    ARRAY['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs', 'System Architecture'],
    'software engineering web development full-stack react next.js node.js typescript postgresql rest api graphql express agile clean code database design microservices unit testing frontend backend',
    2.80
)
ON CONFLICT (title) DO NOTHING;

-- 4. Career AHP Pairwise Matrices (Saaty Scale: 1 to 9, verified CR < 0.10)
-- Criteria Order: ["CORE_COMPUTING", "MATH_STATS", "DOMAIN_SPECIALTY", "CUMULATIVE_GPA"]
-- For Data Scientist:
-- DOMAIN_SPECIALTY (AI) & MATH_STATS are weighted very heavily.
-- Matrix:
-- [ 1.0,   0.5,   0.333, 2.0 ]  (CORE)
-- [ 2.0,   1.0,   0.5,   3.0 ]  (MATH)
-- [ 3.0,   2.0,   1.0,   4.0 ]  (DOMAIN)
-- [ 0.5,   0.333, 0.25,  1.0 ]  (GPA)
-- Consistency Ratio (CR) is approximately 0.015 (< 0.10)
INSERT INTO career_ahp_matrices (
    career_profile_id,
    version,
    matrix_size,
    criteria_order,
    pairwise_matrix,
    calculated_weights,
    lambda_max,
    consistency_index,
    consistency_ratio,
    notes
) VALUES (
    'a1000000-0000-0000-0000-000000000001',
    1,
    4,
    '["CORE_COMPUTING", "MATH_STATS", "DOMAIN_SPECIALTY", "CUMULATIVE_GPA"]'::jsonb,
    '[[1.0, 0.5, 0.3333, 2.0], [2.0, 1.0, 0.5, 3.0], [3.0, 2.0, 1.0, 4.0], [0.5, 0.3333, 0.25, 1.0]]'::jsonb,
    '{"CORE_COMPUTING": 0.160, "MATH_STATS": 0.297, "DOMAIN_SPECIALTY": 0.444, "CUMULATIVE_GPA": 0.099}'::jsonb,
    4.0416,
    0.0139,
    0.0154,
    'Calibrated for Data Science / AI roles where specialized ML and mathematical foundations carry the highest weight.'
) ON CONFLICT DO NOTHING;
