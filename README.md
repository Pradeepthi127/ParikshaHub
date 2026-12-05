# ParikshaHub — examination management MVP

A modular, event-driven MVP for the Algohire Software Engineer take-home assessment. It demonstrates candidate registration, idempotent payment callbacks, deterministic capacity-aware allocation, admit-card job processing, resumable/deduplicated sheet ingestion, versioned scoring, audit events and a basic React dashboard.

> This is an honest MVP, not a claim that all 18 assessment scenarios or production-scale guarantees are complete. Review `docs/solution.md` and `docs/scenario-status.md`.

## Requirements
- Node.js 20+
- npm 10+
- Docker Desktop / Docker Engine with Compose

## Run locally
1. Copy `.env.example` to `.env`.
2. Start infrastructure: `docker compose up -d`
3. Install: `npm install`
4. Initialise database: `npm run db:push -w backend`
5. Start API + UI: `npm run dev`

- UI: http://localhost:5173
- API health: http://localhost:4000/health
- RabbitMQ management: http://localhost:15672 (guest / guest)
- MinIO console: http://localhost:9001 (minioadmin / minioadmin)

## Tests
`npm test`

## Useful endpoints
- `POST /api/candidates`
- `POST /api/payments/callback`
- `POST /api/centres`
- `POST /api/allocations/run`
- `POST /api/admit-cards/generate`
- `GET /api/admit-cards/:candidateId`
- `POST /api/sheets/upload`
- `POST /api/scoring/keys`
- `POST /api/scoring/run`
- `GET /api/results/:candidateId`

See `docs/openapi.yaml` for the API outline and `docs/events.md` for event contracts.

## Demo flow
Create candidates, create centres, run allocation, enqueue admit cards, upload sheet answers, create an answer key and score. The demo UI provides quick links to the APIs; use the sample payloads in `docs/demo.md`.

## Architecture notes
The initial implementation uses one deployable API with domain modules plus an independently runnable worker process. This keeps local setup simple while preserving service boundaries and event contracts. RabbitMQ is used for durable asynchronous jobs; PostgreSQL is the source of truth. Redis is included for future read caching and rate limiting. MinIO is included as the S3-compatible object store; local demo sheet metadata is stored in Postgres.

## Important
Change all demo credentials before any public deployment. Do not put real candidate data or secrets in the public repository. The assessment asks for a public deployment, walkthrough video, and documented limits; those still need to be completed by the candidate.
