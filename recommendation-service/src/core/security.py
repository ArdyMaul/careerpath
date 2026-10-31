from fastapi import Header, HTTPException, status
from src.config import settings


async def verify_internal_api_key(x_internal_api_key: str = Header(..., alias="X-Internal-API-Key")) -> str:
    """
    Enforces service-to-service authentication.
    Prevents unauthorized lateral movement within internal container bridges.
    """
    if x_internal_api_key != settings.INTERNAL_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing X-Internal-API-Key header",
            headers={"WWW-Authenticate": "ApiKey"},
        )
    return x_internal_api_key
