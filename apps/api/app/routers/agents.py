from fastapi import APIRouter

from app.agents.graph import run_orchestration
from app.schemas import AgentDecision, AgentRequest, AgentResponse, AgentStatus

router = APIRouter(prefix="/agents", tags=["agents"])


AGENT_REGISTRY = [
    AgentStatus(
        name="Scheduler Agent",
        responsibility="Creates time blocks, resolves conflicts, and keeps focus windows protected.",
        state="active",
        last_decision="Next available deep-work block is reserved for the highest-risk task.",
        confidence=0.88,
    ),
    AgentStatus(
        name="Task Prioritization Agent",
        responsibility="Ranks work by deadline, leverage, energy fit, and blockers.",
        state="active",
        last_decision="Risk-weighted priority is stronger than simple due-date sorting today.",
        confidence=0.86,
    ),
    AgentStatus(
        name="Weather Agent",
        responsibility="Adjusts plans for rain, heat, storms, and outdoor friction.",
        state="watching",
        last_decision="Weather-aware swaps are ready when location is available.",
        confidence=0.79,
    ),
    AgentStatus(
        name="Location Intelligence Agent",
        responsibility="Uses geofences and commute signals for context-aware reminders.",
        state="watching",
        last_decision="Location reminders stay permissioned until browser location is shared.",
        confidence=0.78,
    ),
    AgentStatus(
        name="Deadline Rescue Agent",
        responsibility="Detects missed-deadline risk and creates rescue protocols.",
        state="active",
        last_decision="Escalate blocked tasks before accepting additional commitments.",
        confidence=0.84,
    ),
    AgentStatus(
        name="Wellness Agent",
        responsibility="Monitors burnout risk, recovery budget, and workload pacing.",
        state="active",
        last_decision="Keep one recovery buffer after intense focus work.",
        confidence=0.81,
    ),
    AgentStatus(
        name="Knowledge Agent",
        responsibility="Indexes documents and answers questions through RAG.",
        state="standby",
        last_decision="Document memory is ready for PDF, transcript, and note ingestion.",
        confidence=0.76,
    ),
    AgentStatus(
        name="Automation Agent",
        responsibility="Prepares reminders, follow-ups, calendar actions, and workflows.",
        state="active",
        last_decision="Require user acceptance before external actions are dispatched.",
        confidence=0.9,
    ),
]


@router.post("/run", response_model=AgentResponse)
async def run_agent(request: AgentRequest) -> AgentResponse:
    result = run_orchestration(request.goal, request.mode, request.context)
    decisions = [AgentDecision(**decision) for decision in list(result.get("decisions", []))]
    return AgentResponse(
        summary=str(result.get("summary", "")),
        recommended_action=str(result.get("recommended_action", "")),
        risk_score=int(result.get("risk_score", 25)),
        next_steps=list(result.get("plan", [])),
        confidence=0.86,
        decisions=decisions,
        delegated_agents=list(result.get("delegated_agents", [])),
    )


@router.get("/status", response_model=list[AgentStatus])
async def list_agent_status() -> list[AgentStatus]:
    return AGENT_REGISTRY
