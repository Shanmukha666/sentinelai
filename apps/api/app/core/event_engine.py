from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime, timezone


@dataclass
class Event:
    type: str
    payload: dict[str, object]
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


class EventEngine:
    def __init__(self) -> None:
        self._handlers: dict[str, list[Callable[[Event], None]]] = {}
        self._history: list[Event] = []

    def subscribe(self, event_type: str, handler: Callable[[Event], None]) -> None:
        self._handlers.setdefault(event_type, []).append(handler)

    def publish(self, event_type: str, payload: dict[str, object]) -> Event:
        event = Event(type=event_type, payload=payload)
        self._history.append(event)
        for handler in self._handlers.get(event_type, []):
            handler(event)
        return event

    def history(self) -> list[Event]:
        return list(self._history)


event_engine = EventEngine()
