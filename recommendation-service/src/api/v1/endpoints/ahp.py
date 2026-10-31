from fastapi import APIRouter, Depends, HTTPException, status
from src.schemas.ahp import PairwiseMatrixRequest, AHPWeightCalculationResponse
from src.services.ahp_engine import AHPEngine
from src.core.security import verify_internal_api_key

router = APIRouter(prefix="/ahp", tags=["AHP Matrix Engine"])


@router.post(
    "/calculate-weights",
    response_model=AHPWeightCalculationResponse,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(verify_internal_api_key)]
)
def calculate_ahp_weights(request: PairwiseMatrixRequest):
    """
    Computes priority vector weights, maximum eigenvalue (lambda_max),
    Consistency Index (CI), and Consistency Ratio (CR) from an n x n pairwise comparison matrix.
    Protected by service-to-service internal authentication.
    """
    try:
        result = AHPEngine.calculate_weights_and_consistency(
            matrix_data=request.matrix,
            criteria_order=request.criteria_order
        )
        return result
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(val_err)
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Mathematical calculation failure: {str(exc)}"
        )
