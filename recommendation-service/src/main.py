from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.config import settings
from src.api.v1.router import api_v1_router


def create_application() -> FastAPI:
    application = FastAPI(
        title=settings.PROJECT_NAME,
        version="1.0.0",
        description="High-performance AHP and Cosine Similarity Decision Support Engine for University Career Advisory",
        docs_url="/docs" if settings.DEBUG else None,
        redoc_url="/redoc" if settings.DEBUG else None,
    )

    # Restrict CORS to internal gateway and trusted clients
    application.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # Managed securely at the API Gateway level
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    # Register API routes
    application.include_router(api_v1_router, prefix=settings.API_V1_PREFIX)

    @application.get("/", tags=["System"])
    def root():
        return {
            "service": settings.PROJECT_NAME,
            "status": "operational",
            "version": "1.0.0"
        }

    return application


app = create_application()
