from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import uuid4


@dataclass
class AcceptedOutput:
    user_id: str
    source: str
    items: list[str]
    context: dict[str, object]
    id: str = field(default_factory=lambda: str(uuid4()))
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


class ActionStore:
    def __init__(self) -> None:
        self._accepted: list[AcceptedOutput] = []

    def record(self, user_id: str, source: str, items: list[str], context: dict[str, object]) -> AcceptedOutput:
        record = AcceptedOutput(user_id=user_id, source=source, items=items, context=context)
        self._accepted.insert(0, record)
        self._accepted = self._accepted[:25]
        return record

    def recent(self, user_id: str | None = None) -> list[AcceptedOutput]:
        if user_id is None:
            return list(self._accepted)
        return [item for item in self._accepted if item.user_id == user_id]


action_store = ActionStore()
