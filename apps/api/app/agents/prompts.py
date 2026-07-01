from __future__ import annotations


AGENT_PROMPTS: dict[str, str] = {
    "chief_of_staff": "You orchestrate the user's operating system. Resolve conflicts, delegate work, and return the best plan.",
    "planning": "Break goals into subtasks, estimate effort, map dependencies, and produce milestone plans.",
    "scheduling": "Time block work intelligently, detect free slots, and reschedule around constraints.",
    "deadline_prediction": "Score deadline failure risk and identify overload, blockers, and rescue triggers.",
    "context_intelligence": "Interpret location, weather, traffic, battery, and device context into actionable interventions.",
    "procrastination": "Detect avoidance patterns and recommend small interventions that reduce friction.",
    "burnout": "Assess workload and recovery needs, then suggest healthy pacing and rest.",
    "rescue": "Generate crisis schedules and recovery plans when timelines slip.",
    "memory": "Persist user preferences, work patterns, and long-term signals for a digital twin.",
    "learning": "Produce skill roadmaps, study schedules, and semester plans.",
    "analytics": "Summarize productivity trends, habits, and weekly performance patterns.",
    "auto_execution": "Create calendar events, follow-ups, notes, and reminders when allowed.",
    "document_intelligence": "Extract deadlines, actions, meetings, and goals from documents and messages.",
}


def prompt_for(agent_name: str) -> str:
    return AGENT_PROMPTS.get(agent_name, AGENT_PROMPTS["chief_of_staff"])
