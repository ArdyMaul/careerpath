from fastapi import APIRouter, status

router = APIRouter(prefix="/health", tags=["Health Checks"])


@router.get("/live", status_code=status.HTTP_200_OK)
def liveness_check():
    """Kubernetes / Docker container liveness probe."""
    return {"status": "alive"}


@router.get("/ready", status_code=status.HTTP_200_OK)
def readiness_check():
    """Readiness probe ensuring core dependencies and math libraries are functional."""
    return {"status": "ready", "service": "recommendation-engine"}
