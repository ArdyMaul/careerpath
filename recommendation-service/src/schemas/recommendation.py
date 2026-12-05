from typing import List, Dict, Optional
from pydantic import BaseModel, Field


class CourseGradeInput(BaseModel):
    course_code: str = Field(..., examples=["CS101"])
    course_name: Optional[str] = Field(None, examples=["Data Structures & Algorithms"])
    grade_point: float = Field(..., ge=0.0, le=4.0, examples=[3.75])
    credits: int = Field(..., gt=0, le=10, examples=[4])
    category: str = Field(
        ...,
        description="Category matching AHP criteria, e.g. CORE_COMPUTING, MATH_STATS, DOMAIN_SPECIALTY",
        examples=["CORE_COMPUTING"]
    )


class StudentProfileInput(BaseModel):
    student_id: str = Field(..., examples=["13520001"])
    interest_narrative: str = Field(
        ...,
        description="Free text expressing passions, projects, and domain interests for TF-IDF Cosine matching",
        examples=["I love deep learning, computer vision, training neural networks, and statistical machine learning in Python."]
    )
    career_aspirations: Optional[str] = Field(None, examples=["AI Researcher / ML Engineer"])
    cumulative_gpa: float = Field(..., ge=0.0, le=4.0, examples=[3.65])
    grades: List[CourseGradeInput] = Field(..., min_length=1)
    alpha_weight: float = Field(
        default=0.50,
        ge=0.0,
        le=1.0,
        description="Weight given to NLP Cosine Similarity interest matching (0.0 to 1.0)"
    )


class CareerProfileInput(BaseModel):
    id: str = Field(..., examples=["a1000000-0000-0000-0000-000000000001"])
    title: str = Field(..., examples=["Data Scientist / AI Engineer"])
    description: str = Field(..., examples=["Designs and deploys statistical and machine learning models."])
    target_corpus: str = Field(
        ...,
        description="Curated domain text corpus used as vector reference for Content-Based Filtering"
    )
    criteria_weights: Dict[str, float] = Field(
        ...,
        description="Calibrated AHP weights for academic categories, e.g. {'CORE_COMPUTING': 0.16, 'MATH_STATS': 0.30, 'DOMAIN_SPECIALTY': 0.44, 'CUMULATIVE_GPA': 0.10}"
    )
    minimum_gpa: float = Field(default=3.00, ge=0.0, le=4.0)


class RecommendationRequest(BaseModel):
    student: StudentProfileInput
    careers: Optional[List[CareerProfileInput]] = Field(
        None,
        description="Optional list of careers to rank. If omitted, engine evaluates against internal seed profiles."
    )


class ExplainableMetrics(BaseModel):
    cosine_similarity: float = Field(..., ge=0.0, le=1.0)
    ahp_academic_readiness: float = Field(..., ge=0.0, le=1.0)
    hybrid_score: float = Field(..., ge=0.0, le=1.0)
    alpha_nlp: float
    beta_ahp: float
    matched_keywords: List[str] = Field(default_factory=list)
    criteria_score_contributions: Dict[str, float] = Field(default_factory=dict)
    meets_gpa_threshold: bool
    counseling_notes: str


class CareerRecommendationItem(BaseModel):
    rank: int
    career_id: str
    career_title: str
    hybrid_score: float
    breakdown: ExplainableMetrics


class RecommendationResponse(BaseModel):
    student_id: str
    evaluated_at: str
    total_evaluated: int
    recommendations: List[CareerRecommendationItem]
