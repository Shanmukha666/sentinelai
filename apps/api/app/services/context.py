from __future__ import annotations

from app.schemas import ContextSignal, ContextSummary


def _normalize_text(value: object | None) -> str:
    if value is None:
        return ""
    return str(value).strip().lower()


def _weather_label(value: object | None) -> str:
    weather = _normalize_text(value)
    if any(keyword in weather for keyword in ("rain", "storm", "shower")):
        return "rain"
    if any(keyword in weather for keyword in ("snow", "hail", "sleet")):
        return "storm"
    if any(keyword in weather for keyword in ("sun", "clear")):
        return "sunny"
    if weather:
        return weather
    return "clear"


def summarize_context(payload: dict[str, object]) -> ContextSummary:
    mode = _normalize_text(payload.get("mode")) or "balanced"
    signals: list[ContextSignal] = []
    location_label = _normalize_text(payload.get("location_label"))
    weather_label = _weather_label(payload.get("weather"))
    battery_level = int(payload.get("battery", 100) or 100)
    hour = int(payload.get("hour", 12) or 12)

    # Enhanced weather-based signals
    if weather_label == "rain":
        signals.append(
            ContextSignal(
                kind="weather",
                severity="medium",
                title="Rain expected",
                description="Outdoor work is likely to be less efficient right now.",
                action="Shift to an indoor focus block, planning session, or recovery task.",
            )
        )

    if weather_label == "storm":
        signals.append(
            ContextSignal(
                kind="weather",
                severity="high",
                title="Severe weather risk",
                description="Travel and outdoor work may be disrupted.",
                action="Avoid nonessential travel and convert the next block into remote work.",
            )
        )

    # Enhanced location-based signals
    if location_label:
        if any(keyword in location_label for keyword in ("home", "house", "apartment")):
            signals.append(
                ContextSignal(
                    kind="location",
                    severity="low",
                    title="At home",
                    description="This is a strong environment for uninterrupted work.",
                    action="Start a 45-minute deep work sprint on your highest-priority task.",
                )
            )
        elif any(keyword in location_label for keyword in ("library", "campus", "university", "study")):
            signals.append(
                ContextSignal(
                    kind="location",
                    severity="low",
                    title="Focus-friendly location",
                    description="Your current environment is aligned with concentration and learning.",
                    action="Launch a 90-minute study block and silence low-priority notifications.",
                )
            )
        elif any(keyword in location_label for keyword in ("cafe", "coffee")):
            signals.append(
                ContextSignal(
                    kind="location",
                    severity="low",
                    title="Cafe detected",
                    description="This is a useful place for moderate-focus execution.",
                    action="Use the next 60 minutes for writing, planning, or lightweight execution.",
                )
            )
        elif any(keyword in location_label for keyword in ("gym", "fitness", "park")):
            signals.append(
                ContextSignal(
                    kind="location",
                    severity="low",
                    title="Near a recovery anchor",
                    description="Your current location can support a health or reset activity.",
                    action="Complete the pending workout or a short recovery walk before the next task.",
                )
            )

    # Enhanced traffic signals
    if payload.get("traffic") == "heavy":
        signals.append(
            ContextSignal(
                kind="traffic",
                severity="high",
                title="Traffic delay",
                description="A commute bottleneck may affect punctuality.",
                action="Leave earlier or move the meeting to a virtual format.",
            )
        )

    # Enhanced battery signals
    if battery_level < 20:
        signals.append(
            ContextSignal(
                kind="battery",
                severity="high",
                title="Critical battery level",
                description="Device power may not last through the next block.",
                action="Save work, plug in immediately, and avoid high-impact mobile tasks.",
            )
        )
    elif battery_level < 40:
        signals.append(
            ContextSignal(
                kind="battery",
                severity="medium",
                title="Battery draining",
                description="Device power is below optimal level.",
                action="Consider charging during the next break or switch to offline tasks.",
            )
        )

    # Enhanced time-based signals
    if 9 <= hour <= 11:
        signals.append(
            ContextSignal(
                kind="time",
                severity="low",
                title="Morning peak window",
                description="This is typically your highest-energy period for creative work.",
                action="Tackle the most challenging or creative task now while energy is high.",
            )
        )
    elif 11 <= hour <= 14:
        signals.append(
            ContextSignal(
                kind="time",
                severity="low",
                title="Midday execution window",
                description="This is usually a good slot for focused output or progress work.",
                action="Use this window for the hardest task before meetings fragment the day.",
            )
        )
    elif 14 <= hour <= 17:
        signals.append(
            ContextSignal(
                kind="time",
                severity="low",
                title="Afternoon momentum",
                description="Energy may be dipping; good for administrative or routine tasks.",
                action="Focus on email, planning, or lower-stakes execution tasks.",
            )
        )
    elif hour >= 19:
        signals.append(
            ContextSignal(
                kind="time",
                severity="low",
                title="Evening recovery",
                description="Best time for review, planning, and low-energy activities.",
                action="Review today's progress, plan tomorrow, and avoid starting new complex tasks.",
            )
        )

    # Crisis mode signal
    if mode == "crisis":
        signals.append(
            ContextSignal(
                kind="mode",
                severity="high",
                title="Crisis mode activated",
                description="The system will optimize for recovery and deadline salvage.",
                action="Suspend low-value work and create a rescue plan for the most at-risk deadline.",
            )
        )

    # Add proactive deadline warning if context suggests overdue risk
    if payload.get("overdue", False):
        signals.append(
            ContextSignal(
                kind="deadline",
                severity="high",
                title="Overdue tasks detected",
                description="One or more tasks have passed their deadline.",
                action="Immediately address overdue tasks or negotiate new deadlines.",
            )
        )

    # Meeting load warning
    meeting_load = int(payload.get("meeting_load", 0) or 0)
    if meeting_load > 4:
        signals.append(
            ContextSignal(
                kind="schedule",
                severity="medium",
                title="High meeting load",
                description=f"You have {meeting_load} meetings scheduled today.",
                action="Protect at least one 90-minute deep-work block between meetings.",
            )
        )

    interventions = [signal.action for signal in signals] or ["Continue current schedule and monitor context."]
    return ContextSummary(mode=mode, signals=signals, recommended_interventions=interventions)
