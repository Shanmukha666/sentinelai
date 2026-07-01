# Sentinel AI

Sentinel AI is an AI-powered executive productivity operating system. It combines task planning, context awareness, specialist agents, deadline rescue, focus sessions, and knowledge memory into one calm command surface.

## Current product surface

- `apps/web`: Next.js 15 executive dashboard
- `apps/api`: FastAPI backend for orchestration, context, ingestion, task, analytics, and agent workflows
- `prisma`: PostgreSQL schema, migrations, and seed data
- `docker-compose.yml`: local services for Postgres, Redis, Qdrant, and the app containers
- `docs/architecture.md`: system architecture and event flow
- `docs/agent-workflows.md`: LangGraph orchestration map and prompts
- `docs/testing-deployment.md`: testing strategy and deployment notes

## What is implemented

- Executive dashboard with live context, task command center, focus timer, deadline radar, analytics cards, and accepted AI output.
- FastAPI endpoints for health, dashboard summary, analytics, context resolution, inbox ingestion, tasks, streaming, agent runs, and agent status.
- LangGraph orchestration across personal assistant, task prioritization, context intelligence, deadline rescue, wellness, and automation agents.
- Production-shaped Prisma schema for auth, sessions, devices, MFA, API keys, planning, reminders, integrations, embeddings, knowledge nodes, agent decisions, audit logs, and soft deletes.

## Quick start

1. Install Node.js 20+ and Python 3.11+.
2. Run `npm install`.
3. Run the backend with `npm run dev:api`.
4. Run the web app with `npm run dev:web`.
5. Open `http://localhost:3000/dashboard`.

## Useful commands

- `npm run build:web`: compile the Next.js app.
- `npm run db:generate`: validate the Prisma schema and generate the client.
- `npm run db:migrate`: apply local PostgreSQL migrations.

## Integration stance

Provider records exist for Google, Microsoft, Slack, Discord, Zoom, WhatsApp, Telegram, GitHub, and Notion. OAuth apps, webhook credentials, background workers, and external dispatch should be configured per environment before enabling real autonomous actions.

