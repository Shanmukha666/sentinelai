# LangGraph Workflows

## Orchestration Graph

```mermaid
stateDiagram-v2
  [*] --> ChiefOfStaff
  ChiefOfStaff --> Planning
  Planning --> Scheduling
  Scheduling --> DeadlinePrediction
  DeadlinePrediction --> ContextIntelligence
  ContextIntelligence --> Procrastination
  Procrastination --> Burnout
  Burnout --> Rescue
  Rescue --> AutoExecution
  AutoExecution --> Memory
  Memory --> Analytics
  Analytics --> [*]
```

## Current Implementation

- `chief_of_staff`: coordinates the flow and returns the final plan.
- `planning_agent`: decomposes goals into subtasks and milestones.
- `risk_agent`: computes a simple risk score from the current context.
- `context_intelligence`: converts weather, traffic, and battery into signals.
- `document_intelligence`: extracts deadlines and actions from captured inputs.

## Prompt Strategy

Each agent prompt is stored in `apps/api/app/agents/prompts.py` and kept narrow:

- Chief of Staff: orchestration and conflict resolution.
- Planning: decomposition and dependency mapping.
- Scheduling: time-blocking and rescheduling.
- Deadline Prediction: failure probability and overload detection.
- Context Intelligence: environment-aware interventions.
- Procrastination: avoidance detection and interventions.
- Burnout: recovery recommendations.
- Rescue: crisis mode and recovery schedules.
- Memory: long-term user profile updates.
- Learning: study roadmaps and semester planning.
- Analytics: productivity and habit reporting.
- Auto-Execution: events, notes, and follow-ups.
- Document Intelligence: parse and extract action items.
