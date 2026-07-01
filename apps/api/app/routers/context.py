from fastapi import APIRouter

from app.core.action_store import action_store
from app.schemas import (
    AcceptedOutputRecord,
    AcceptedOutputRequest,
    ContextResolveRequest,
    ContextResolveResponse,
    ContextSummary,
)
from app.services.context import summarize_context
from app.services.location_weather import resolve_place_and_weather

router = APIRouter(prefix="/context", tags=["context"])


@router.post("/signals", response_model=ContextSummary)
async def signals(payload: dict[str, object]) -> ContextSummary:
    return summarize_context(payload)


@router.post("/resolve", response_model=ContextResolveResponse)
async def resolve(payload: ContextResolveRequest) -> ContextResolveResponse:
    location_label = "Current location"
    weather = "clear"
    temperature = None
    wind_speed = None
    precipitation = None

    if payload.latitude is not None and payload.longitude is not None:
        enrichment = await resolve_place_and_weather(payload.latitude, payload.longitude)
        location_label = str(enrichment["location_label"])
        weather = str(enrichment["weather"])
        temperature = enrichment.get("temperature")
        wind_speed = enrichment.get("wind_speed")
        precipitation = enrichment.get("precipitation")

    summary = summarize_context(
        {
            "mode": payload.mode,
            "location_label": location_label,
            "weather": weather,
            "battery": payload.battery,
            "traffic": payload.traffic,
            "hour": payload.hour if payload.hour is not None else 12,
        }
    )

    return ContextResolveResponse(
        mode=summary.mode,
        location_label=location_label,
        weather=weather,
        temperature=temperature,
        wind_speed=wind_speed,
        precipitation=precipitation,
        signals=summary.signals,
        recommended_interventions=summary.recommended_interventions,
    )


@router.post("/accept", response_model=AcceptedOutputRecord)
async def accept_output(payload: AcceptedOutputRequest) -> AcceptedOutputRecord:
    record = action_store.record(
        user_id=payload.user_id,
        source=payload.source,
        items=payload.items,
        context=payload.context,
    )
    return AcceptedOutputRecord(
        id=record.id,
        user_id=record.user_id,
        source=record.source,
        items=record.items,
        context=record.context,
        created_at=record.created_at,
    )


@router.get("/accepted", response_model=list[AcceptedOutputRecord])
async def recent_accepted(user_id: str | None = None) -> list[AcceptedOutputRecord]:
    records = action_store.recent(user_id)
    return [
        AcceptedOutputRecord(
            id=record.id,
            user_id=record.user_id,
            source=record.source,
            items=record.items,
            context=record.context,
            created_at=record.created_at,
        )
        for record in records
    ]
