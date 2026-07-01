from __future__ import annotations

from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from app.agents.prompts import prompt_for


class OrchestrationState(TypedDict, total=False):
    goal: str
    mode: str
    context: dict[str, object]
    summary: str
    plan: list[str]
    risk_score: int
    recommended_action: str
    decisions: list[dict[str, object]]
    delegated_agents: list[str]


def _append_decision(
    state: OrchestrationState,
    agent: str,
    decision: str,
    rationale: str,
    action_type: str,
    confidence: float = 0.86,
) -> OrchestrationState:
    decisions = list(state.get("decisions", []))
    decisions.append(
        {
            "agent": agent,
            "decision": decision,
            "rationale": rationale,
            "confidence": confidence,
            "action_type": action_type,
        }
    )
    delegated = list(dict.fromkeys([*state.get("delegated_agents", []), agent]))
    return {**state, "decisions": decisions, "delegated_agents": delegated}


def chief_of_staff(state: OrchestrationState) -> OrchestrationState:
    goal = state.get("goal", "")
    summary = f"Coordinating agents for goal: {goal}".strip()
    state = {**state, "summary": summary, "recommended_action": "Generate a structured plan and reserve focus time."}
    return _append_decision(
        state,
        "Personal Assistant Agent",
        "Route the request through planning, context, risk, wellness, and automation checks.",
        "Executive requests need an end-to-end plan with guardrails, not an isolated task list.",
        "automation",
        0.9,
    )


def planning_agent(state: OrchestrationState) -> OrchestrationState:
    goal = state.get("goal", "")
    context = state.get("context", {})
    
    # Enhanced planning with context-aware scheduling
    base_plan = [
        f"Define the outcome for: {goal}",
        "Rank commitments by deadline risk, leverage, and energy requirement.",
        "Reserve the next deep-work block for the highest-risk active task.",
        "Add dependency checkpoints before each deadline window.",
    ]
    
    # Add context-specific planning
    if context.get("weather") in ["rain", "storm"]:
        base_plan.append("Reschedule outdoor tasks for clear weather windows.")
        base_plan.append("Replace outdoor blocks with indoor focus or planning.")
    
    if int(context.get("battery", 100) or 100) < 25:
        base_plan.append("Prioritize offline-safe tasks until charging is available.")
        base_plan.append("Avoid high-bandwidth or compute-intensive tasks.")
    
    if context.get("traffic") == "heavy":
        base_plan.append("Add 15-30 minute commute buffers before location-bound meetings.")
        base_plan.append("Consider virtual alternatives for non-essential in-person meetings.")
    
    # Energy-aware scheduling
    hour = int(context.get("hour", 12) or 12)
    if 9 <= hour <= 11:
        base_plan.insert(1, "Schedule high-energy creative work during morning peak.")
    elif 14 <= hour <= 16:
        base_plan.insert(1, "Focus on execution and administrative tasks in afternoon.")
    elif hour >= 19:
        base_plan.insert(1, "Reserve evening for review, planning, and low-energy tasks.")
    
    state = {**state, "plan": base_plan}
    return _append_decision(
        state,
        "Task Prioritization Agent",
        "Use risk-weighted priority with context-aware scheduling adjustments.",
        "The user asked for deadline protection and proactive planning with environmental awareness.",
        "prioritize",
        0.88,
    )


def context_agent(state: OrchestrationState) -> OrchestrationState:
    context = state.get("context", {})
    weather = str(context.get("weather", "")).lower()
    battery = int(context.get("battery", 100) or 100)
    interventions: list[str] = []
    if "rain" in weather or "storm" in weather:
        interventions.append("Move outdoor commitments into indoor focus or recovery blocks.")
    if battery < 25:
        interventions.append("Front-load offline-safe work until the device is charging.")
    if context.get("traffic") == "heavy":
        interventions.append("Add commute buffer before location-bound commitments.")

    plan = [*state.get("plan", []), *interventions]
    state = {**state, "plan": plan}
    return _append_decision(
        state,
        "Weather and Location Intelligence Agents",
        interventions[0] if interventions else "No disruptive weather, traffic, battery, or location signal detected.",
        "Context signals should modify the schedule before reminders become urgent.",
        "context",
        0.82,
    )


def risk_agent(state: OrchestrationState) -> OrchestrationState:
    context = state.get("context", {})
    risk_score = 25
    if context.get("overdue", False):
        risk_score += 35
    if context.get("meeting_load", 0) > 4:
        risk_score += 20
    if context.get("traffic") == "heavy":
        risk_score += 12
    if int(context.get("battery", 100) or 100) < 20:
        risk_score += 10
    state = {**state, "risk_score": min(100, risk_score)}
    return _append_decision(
        state,
        "Deadline Rescue Agent",
        "Keep a rescue protocol ready if risk crosses 60.",
        "Deadline failure risk rises when overload combines with context friction.",
        "notify",
        0.84,
    )


def wellness_agent(state: OrchestrationState) -> OrchestrationState:
    risk_score = int(state.get("risk_score", 25))
    if risk_score > 60:
        recommendation = "Schedule a recovery buffer after the rescue block."
        action = "wellness"
    else:
        recommendation = "Protect one recovery block so productivity does not trade against health."
        action = "wellness"
    state = {**state, "plan": [*state.get("plan", []), recommendation]}
    return _append_decision(
        state,
        "Wellness Agent",
        recommendation,
        "Sustained output depends on workload pacing and recovery, not only task compression.",
        action,
        0.8,
    )


def automation_agent(state: OrchestrationState) -> OrchestrationState:
    """Enhanced automation agent with autonomous task planning and execution capabilities."""
    goal = state.get("goal", "")
    context = state.get("context", {})
    plan = state.get("plan", [])
    risk_score = int(state.get("risk_score", 25))
    
    autonomous_actions = []
    
    # Autonomous deadline monitoring
    if risk_score > 60:
        autonomous_actions.append("Create automated deadline countdown notifications")
        autonomous_actions.append("Schedule pre-deadline check-in reminders at 24h, 4h, and 1h intervals")
    
    # Autonomous focus block protection
    if context.get("mode") == "executive":
        autonomous_actions.append("Automatically block calendar for highest-priority task execution")
        autonomous_actions.append("Enable do-not-disturb mode during scheduled deep-work blocks")
    
    # Autonomous context adaptation
    if context.get("weather") in ["rain", "storm"]:
        autonomous_actions.append("Auto-reschedule outdoor tasks to next clear weather window")
    
    if int(context.get("battery", 100) or 100) < 30:
        autonomous_actions.append("Switch to offline-first task queue when battery is low")
    
    # Autonomous progress tracking
    autonomous_actions.append("Automatically track task completion rates and adjust priority weights")
    autonomous_actions.append("Generate daily productivity summaries with AI insights")
    
    # Enhanced plan with autonomous actions
    enhanced_plan = plan + autonomous_actions
    
    state = {
        **state,
        "plan": enhanced_plan,
        "recommended_action": "Review and approve autonomous actions, then execute the generated plan with AI-assisted scheduling.",
    }
    
    return _append_decision(
        state,
        "Automation Agent",
        f"Prepared {len(autonomous_actions)} autonomous actions for user approval and execution.",
        "Autonomous execution reduces planning overhead while maintaining user control through approval gates.",
        "automation",
        0.87,
    )


def build_orchestration_graph():
    graph = StateGraph(OrchestrationState)
    graph.add_node("chief_of_staff", chief_of_staff)
    graph.add_node("planning_agent", planning_agent)
    graph.add_node("context_agent", context_agent)
    graph.add_node("risk_agent", risk_agent)
    graph.add_node("wellness_agent", wellness_agent)
    graph.add_node("automation_agent", automation_agent)
    graph.add_edge(START, "chief_of_staff")
    graph.add_edge("chief_of_staff", "planning_agent")
    graph.add_edge("planning_agent", "context_agent")
    graph.add_edge("context_agent", "risk_agent")
    graph.add_edge("risk_agent", "wellness_agent")
    graph.add_edge("wellness_agent", "automation_agent")
    graph.add_edge("automation_agent", END)
    return graph.compile()


orchestration_graph = build_orchestration_graph()


def run_orchestration(goal: str, mode: str, context: dict[str, object]) -> OrchestrationState:
    state: OrchestrationState = {"goal": goal, "mode": mode, "context": context}
    result = orchestration_graph.invoke(state)
    result.setdefault("summary", prompt_for("chief_of_staff"))
    result.setdefault("recommended_action", "Convert the plan into a time-blocked execution schedule.")
    result.setdefault("plan", [])
    result.setdefault("risk_score", 25)
    result.setdefault("decisions", [])
    result.setdefault("delegated_agents", [])
    return result
