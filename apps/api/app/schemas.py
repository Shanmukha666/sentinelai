from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class AgentRequest(BaseModel):
    user_id: str = Field(min_length=1)
    goal: str = Field(min_length=1)
    mode: Literal["executive", "analytics", "life", "crisis"] = "executive"
    context: dict[str, object] = Field(default_factory=dict)


class AgentResponse(BaseModel):
    summary: str
    recommended_action: str
    risk_score: int = Field(ge=0, le=100)
    next_steps: list[str]
    confidence: float = Field(ge=0, le=1)
    decisions: list["AgentDecision"] = Field(default_factory=list)
    delegated_agents: list[str] = Field(default_factory=list)


class AgentDecision(BaseModel):
    agent: str
    decision: str
    rationale: str
    confidence: float = Field(ge=0, le=1)
    action_type: Literal["schedule", "prioritize", "notify", "context", "memory", "wellness", "knowledge", "automation"]


class AgentStatus(BaseModel):
    name: str
    responsibility: str
    state: Literal["active", "standby", "watching"]
    last_decision: str
    confidence: float = Field(ge=0, le=1)


class DashboardSummary(BaseModel):
    focus_score: int
    momentum_score: int
    deadline_risk: int
    burnout_risk: str
    intervention_count: int
    opportunity_count: int


class ContextSignal(BaseModel):
    kind: str
    severity: Literal["low", "medium", "high"]
    title: str
    description: str
    action: str


class IngestedItem(BaseModel):
    kind: Literal["task", "deadline", "meeting", "follow_up", "goal"]
    title: str
    source: str
    due_at: datetime | None = None
    confidence: float = Field(ge=0, le=1)


class IngestionPayload(BaseModel):
    source_type: Literal["email", "pdf", "screenshot", "voice", "clipboard", "transcript"]
    source_id: str
    content: str
    metadata: dict[str, object] = Field(default_factory=dict)


class ContextSummary(BaseModel):
    mode: str
    signals: list[ContextSignal]
    recommended_interventions: list[str]


class ContextResolveRequest(BaseModel):
    mode: Literal["executive", "analytics", "life", "crisis"] = "executive"
    latitude: float | None = None
    longitude: float | None = None
    accuracy: float | None = None
    battery: int = 100
    traffic: Literal["light", "moderate", "heavy"] = "light"
    hour: int | None = None


class ContextResolveResponse(BaseModel):
    mode: str
    location_label: str
    weather: str
    temperature: float | None = None
    wind_speed: float | None = None
    precipitation: float | None = None
    signals: list[ContextSignal]
    recommended_interventions: list[str]


class AcceptedOutputRequest(BaseModel):
    user_id: str = Field(min_length=1)
    source: str = Field(min_length=1)
    items: list[str] = Field(min_length=1)
    context: dict[str, object] = Field(default_factory=dict)


class AcceptedOutputRecord(BaseModel):
    id: str
    user_id: str
    source: str
    items: list[str]
    context: dict[str, object]
    created_at: datetime


class TaskCreateRequest(BaseModel):
    user_id: str = Field(min_length=1)
    title: str = Field(min_length=1, max_length=140)
    category: Literal["study", "gym", "work", "personal", "other"] = "work"
    estimated_minutes: int = Field(default=30, ge=5, le=480)


class TaskUpdateRequest(BaseModel):
    status: Literal["active", "blocked", "done", "archived"]


class TaskRecord(BaseModel):
    id: str
    user_id: str
    title: str
    category: Literal["study", "gym", "work", "personal", "other"]
    status: Literal["active", "blocked", "done", "archived"]
    estimated_minutes: int
    created_at: datetime
    updated_at: datetime
    completed_at: datetime | None = None


class TaskSummary(BaseModel):
    total: int
    completed: int
    active: int
    blocked: int
    completion_rate: float
