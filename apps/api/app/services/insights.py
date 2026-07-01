from __future__ import annotations

from app.schemas import DashboardSummary


def build_dashboard_summary() -> DashboardSummary:
    return DashboardSummary(
        focus_score=91,
        momentum_score=84,
        deadline_risk=27,
        burnout_risk="low",
        intervention_count=3,
        opportunity_count=4,
    )


def score_deadline_risk(task_count: int, due_soon: int, blocked: int) -> int:
    score = task_count * 4 + due_soon * 15 + blocked * 18
    return min(100, score)

