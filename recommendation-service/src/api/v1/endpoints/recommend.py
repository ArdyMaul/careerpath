from fastapi import APIRouter, Depends, HTTPException, status
from src.schemas.recommendation import RecommendationRequest, RecommendationResponse
from src.services.hybrid_recommender import HybridRecommendationService
from src.core.security import verify_internal_api_key

router = APIRouter(prefix="/recommend", tags=["Recommendation Engine"])


@router.post(
    "/evaluate",
    response_model=RecommendationResponse,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(verify_internal_api_key)]
)
def evaluate_career_recommendations(request: RecommendationRequest):
    """
    Evaluates student transcript and interest narrative against career profiles.
    Returns ranked career recommendations with full explainability (XAI) metrics.
    """
    try:
        response = HybridRecommendationService.evaluate(
            student=request.student,
            career_catalog=request.careers
        )
        return response
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Recommendation evaluation failed: {str(exc)}"
        )
