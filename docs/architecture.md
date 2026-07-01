# Sentinel AI Architecture

## System Overview

Sentinel AI is structured as a monorepo with a React executive surface and a Python AI control plane.

```mermaid
flowchart LR
  subgraph Web[Next.js 15 Web]
    UI[Executive Dashboard]
    CX[Context View]
    LX[Life Inbox]
  end

  subgraph API[FastAPI + LangGraph]
    ORCH[Chief of Staff Orchestrator]
    PLAN[Planning Agent]
    SCHED[Scheduling Agent]
    RISK[Deadline Prediction Agent]
    CONTEXT[Context Intelligence Agent]
    MEM[Memory Agent]
    EXEC[Auto-Execution Agent]
    DOC[Document Intelligence Agent]
  end

  subgraph Infra[Data + Infra]
    PG[(PostgreSQL + Prisma)]
    REDIS[(Redis)]
    QDRANT[(Qdrant)]
  end

  UI --> ORCH
  CX --> CONTEXT
  LX --> DOC
  ORCH --> PLAN --> SCHED --> RISK
  ORCH --> MEM
  CONTEXT --> EXEC
  DOC --> PG
  ORCH --> PG
  ORCH --> REDIS
  ORCH --> QDRANT
```

## Core Flow

1. Context signals enter through web, integrations, or the event engine.
2. The Chief of Staff agent coordinates planning, scheduling, and risk scoring.
3. The memory layer stores durable preferences and long-term patterns.
4. Auto-execution can create follow-ups, calendar events, and recovery plans when permitted.
5. The dashboard renders executive state, analytics trends, and life context.

## Production Data Domains

The persistence model is organized around the operating-system primitives required for a commercial productivity assistant:

- Identity and access: users, OAuth identities, sessions, trusted devices, MFA factors, API keys, roles, audit logs.
- Planning: projects, goals, tasks, subtasks, schedules, reminders, focus sessions, recovery plans.
- Context: location events, weather events, notifications, predictions, productivity analytics.
- Knowledge: documents, embeddings, knowledge nodes, agent memory, agent decisions.
- Integrations: provider records for Google, Slack, Discord, Microsoft, Zoom, WhatsApp, Telegram, GitHub, and Notion.

Mutable user-owned entities include `deletedAt` fields for soft delete flows. External tokens should be stored through a secrets provider and referenced by `tokenRef`, not persisted directly.

## Agent Control Plane

The `/v1/agents/run` endpoint now returns a transparent decision trail:

- `delegated_agents`: the specialist agents used for the run.
- `decisions`: agent, action type, rationale, and confidence.
- `next_steps`: user-approvable execution steps.

The `/v1/agents/status` endpoint exposes the active specialist registry used by the dashboard. Provider-specific execution remains permissioned: generated calendar blocks, reminders, emails, and workflow actions should be accepted by the user before dispatch.

## Product Principles

- Predict before reminding.
- Optimize for energy, not only time.
- Turn context into intervention.
- Prefer rescue and recovery when risk climbs.
