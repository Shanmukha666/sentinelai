from fastapi import APIRouter

from app.services.insights import build_dashboard_summary

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary")
async def summary() -> dict[str, object]:
    dashboard = build_dashboard_summary()
    return dashboard.model_dump()
