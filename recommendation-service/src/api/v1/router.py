from fastapi import APIRouter
from src.api.v1.endpoints import health, ahp, recommend

api_v1_router = APIRouter()

api_v1_router.include_router(health.router)
api_v1_router.include_router(ahp.router)
api_v1_router.include_router(recommend.router)
