# Event and queue catalogue

## RabbitMQ queues
### `admit-card.generate`
Payload v1: `{ "candidateId": "string" }`
Producer: API `POST /api/admit-cards/generate`
Consumer: `backend/src/worker.ts`
Delivery: durable queue, persistent message, manual acknowledgement. Failed jobs are rejected; a production deployment should add bounded retry with backoff and a dead-letter queue.

### `sheet.score`
Reserved for future scoring workers. No consumer is currently implemented.

## Database audit events
- `CANDIDATE_REGISTERED`
- `PAYMENT_SUCCESS` / `PAYMENT_FAILED`
- `ALLOCATION_COMPLETED`
- `ADMIT_CARD_GENERATED`

Consumers must treat event delivery as at-least-once and use stable event IDs/idempotency keys when expanded.
