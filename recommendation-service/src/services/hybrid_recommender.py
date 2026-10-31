from datetime import datetime, timezone
from typing import List, Optional
from src.schemas.recommendation import (
    StudentProfileInput,
    CareerProfileInput,
    RecommendationResponse,
    CareerRecommendationItem,
    ExplainableMetrics
)
from src.services.cosine_engine import CosineEngine
from src.services.ahp_engine import AHPEngine


# Built-in fallback career profiles if not injected dynamically via DB/API
DEFAULT_CAREER_PROFILES: List[CareerProfileInput] = [
    CareerProfileInput(
        id="a1000000-0000-0000-0000-000000000001",
        title="Data Scientist / AI Engineer",
        description="Analyzes complex datasets, builds predictive models using machine learning and deep learning, and deploys intelligent systems.",
        target_corpus="machine learning data science artificial intelligence python pytorch deep learning statistics neural networks pandas scikit-learn data mining predictive modeling nlp big data sql regression clustering feature engineering mathematical optimization",
        criteria_weights={"CORE_COMPUTING": 0.160, "MATH_STATS": 0.297, "DOMAIN_SPECIALTY": 0.444, "CUMULATIVE_GPA": 0.099},
        minimum_gpa=3.20
    ),
    CareerProfileInput(
        id="a1000000-0000-0000-0000-000000000002",
        title="Cloud DevOps & Systems Architect",
        description="Designs and maintains resilient scalable infrastructure, CI/CD pipelines, container orchestration, and automated deployment architectures.",
        target_corpus="cloud computing devops infrastructure docker kubernetes microservices terraform aws gcp linux networking automation ci/cd pipeline gitlab bash scripting monitoring prometheus grafana high availability reliability",
        criteria_weights={"CORE_COMPUTING": 0.350, "MATH_STATS": 0.100, "DOMAIN_SPECIALTY": 0.450, "CUMULATIVE_GPA": 0.100},
        minimum_gpa=3.00
    ),
    CareerProfileInput(
        id="a1000000-0000-0000-0000-000000000003",
        title="Full-Stack Software Engineer",
        description="Develops end-to-end web applications, microservices backends, responsive user interfaces, and robust REST/GraphQL APIs.",
        target_corpus="software engineering web development full-stack react next.js node.js typescript postgresql rest api graphql express agile clean code database design microservices unit testing frontend backend",
        criteria_weights={"CORE_COMPUTING": 0.450, "MATH_STATS": 0.100, "DOMAIN_SPECIALTY": 0.350, "CUMULATIVE_GPA": 0.100},
        minimum_gpa=2.80
    )
]


class HybridRecommendationService:
    """
    Decision Support System Hybrid Recommender:
    Harmonizes Content-Based Filtering (Cosine Similarity) with Multi-Criteria Academic Transcripts (AHP).
    """

    @classmethod
    def evaluate(
        cls,
        student: StudentProfileInput,
        career_catalog: Optional[List[CareerProfileInput]] = None
    ) -> RecommendationResponse:
        targets = career_catalog if career_catalog and len(career_catalog) > 0 else DEFAULT_CAREER_PROFILES

        # Normalize weights
        alpha = student.alpha_weight
        beta = round(1.0 - alpha, 4)

        # Combine student interest narrative with aspirations
        full_student_text = f"{student.interest_narrative} {student.career_aspirations or ''}"

        recommendation_items: List[CareerRecommendationItem] = []

        for career in targets:
            # 1. Compute Content-Based Filtering (Cosine Similarity)
            cosine_score, matched_keywords = CosineEngine.calculate_similarity(
                student_text=full_student_text,
                career_corpus=career.target_corpus
            )

            # 2. Compute Academic Readiness (AHP)
            ahp_score, criteria_breakdown = AHPEngine.evaluate_transcript_readiness(
                grades=student.grades,
                cumulative_gpa=student.cumulative_gpa,
                criteria_weights=career.criteria_weights
            )

            # 3. Hybrid Fusion
            hybrid_score = round((alpha * cosine_score) + (beta * ahp_score), 4)

            # 4. Academic threshold check & Counseling Notes
            meets_gpa = student.cumulative_gpa >= career.minimum_gpa
            if not meets_gpa:
                notes = (
                    f"Academic Warning: Cumulative GPA ({student.cumulative_gpa:.2f}) is below target threshold ({career.minimum_gpa:.2f}). "
                    "Consider retaking foundational courses before selecting this career track."
                )
            else:
                top_crit = max(criteria_breakdown.items(), key=lambda x: x[1])[0] if criteria_breakdown else "academic"
                notes = (
                    f"Strong alignment detected. Highest academic contribution from '{top_crit}'. "
                    f"Student shows {cosine_score * 100:.1f}% narrative interest alignment."
                )

            metrics = ExplainableMetrics(
                cosine_similarity=cosine_score,
                ahp_academic_readiness=ahp_score,
                hybrid_score=hybrid_score,
                alpha_nlp=alpha,
                beta_ahp=beta,
                matched_keywords=matched_keywords,
                criteria_score_contributions=criteria_breakdown,
                meets_gpa_threshold=meets_gpa,
                counseling_notes=notes
            )

            recommendation_items.append(
                CareerRecommendationItem(
                    rank=0,  # Will be ranked after sorting
                    career_id=career.id,
                    career_title=career.title,
                    hybrid_score=hybrid_score,
                    breakdown=metrics
                )
            )

        # Sort descending by hybrid_score
        recommendation_items.sort(key=lambda x: x.hybrid_score, reverse=True)

        # Assign ranks
        for idx, item in enumerate(recommendation_items, start=1):
            item.rank = idx

        return RecommendationResponse(
            student_id=student.student_id,
            evaluated_at=datetime.now(timezone.utc).isoformat(),
            total_evaluated=len(recommendation_items),
            recommendations=recommendation_items
        )
