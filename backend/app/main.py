from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.v1.router import api_router


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "BranchIQ AI - Intelligent Banking Operations "
        "and Customer Experience Optimization Platform"
    ),
    docs_url="/docs",
    redoc_url="/redoc"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(
    api_router,
    prefix=settings.api_prefix
)


@app.get("/", tags=["Platform"])
def root():
    return {
        "application": "BranchIQ AI",
        "tagline": "Predict Demand. Optimize Operations. Transform Banking.",
        "version": settings.app_version,
        "status": "running",
        "documentation": "/docs",
        "health": f"{settings.api_prefix}/health"
    }
