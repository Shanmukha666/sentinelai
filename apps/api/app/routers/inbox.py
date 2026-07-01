from fastapi import APIRouter

from app.schemas import IngestedItem, IngestionPayload

router = APIRouter(prefix="/inbox", tags=["inbox"])


@router.post("/ingest")
async def ingest(payload: IngestionPayload) -> dict[str, object]:
    extracted: list[IngestedItem] = []
    text = payload.content.lower()

    if "deadline" in text:
        extracted.append(
            IngestedItem(kind="deadline", title="Extracted deadline", source=payload.source_id, confidence=0.88)
        )
    if "meeting" in text:
        extracted.append(
            IngestedItem(kind="meeting", title="Extracted meeting", source=payload.source_id, confidence=0.86)
        )
    if "follow" in text or "action" in text:
        extracted.append(
            IngestedItem(kind="follow_up", title="Extracted follow-up", source=payload.source_id, confidence=0.84)
        )
    if not extracted:
        extracted.append(IngestedItem(kind="task", title="Create review task", source=payload.source_id, confidence=0.62))

    return {"items": [item.model_dump() for item in extracted], "source_type": payload.source_type}
