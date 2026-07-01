from fastapi import APIRouter

from app.services.analytics import build_weekly_trends

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/weekly")
async def weekly() -> dict[str, object]:
    return build_weekly_trends()
