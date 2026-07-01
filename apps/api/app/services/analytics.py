from __future__ import annotations


def build_weekly_trends() -> dict[str, object]:
    return {
        "completionTrend": [62, 66, 71, 78, 84, 88, 91],
        "procrastinationTrend": [24, 22, 20, 17, 15, 13, 11],
        "burnoutIndicators": ["Sleeping less than planned", "Back-to-back meetings", "No recovery block on Thursday"],
        "weeklyReport": "Momentum is improving, but Thursday remains overloaded. Front-load deep work before lunch.",
    }
