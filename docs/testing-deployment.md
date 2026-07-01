# Testing and Deployment

## Testing Strategy

- Backend syntax validation: `python -m compileall apps/api/app`
- Web surface validation: Next.js type and lint checks
- Integration tests: API route smoke tests for summary, analytics, context, and ingestion
- Seed verification: run the Prisma seed and confirm the demo user and project graph

## Local Development

1. Copy `.env.example` to `.env`.
2. Start Postgres, Redis, and Qdrant with `docker compose up -d postgres redis qdrant`.
3. Run the API: `python -m uvicorn app.main:app --reload --app-dir apps/api`.
4. Run the web app: `npm run dev:web`.

## Deployment

- Web: deploy the Next.js app to Vercel.
- API: deploy the FastAPI container to Railway or Docker-hosted infrastructure.
- Database: use Supabase or managed PostgreSQL.
- Vector search: use Qdrant Cloud or a managed equivalent.
- Observability: connect Sentry and PostHog through environment variables.

## Docker

Use `docker compose up --build` for a full local stack.
