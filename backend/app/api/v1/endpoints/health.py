from datetime import datetime, timezone
from fastapi import APIRouter

from app.core.config import settings


router = APIRouter(tags=["System Health"])


@router.get("/health")
def health():
    return {
        "status": "healthy",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "components": {
            "api": "operational",
            "database": "not_configured",
            "redis": "not_configured",
            "ml_engine": "pending",
            "ai_copilot": "pending"
        }
    }
