# Solution document

## Derived requirements
- A candidate may have one exam-fee payment record; repeated successful gateway callbacks must not create a second charge.
- Allocation is deterministic for identical ordered input and never assigns beyond a centre's capacity. Accessibility and scribe capacity are hard constraints.
- Long-running admit-card generation is queued and processed independently of HTTP requests.
- Sheet ingestion is deduplicated by `(batchId, checksum)`.
- Answer keys are versioned records; scoring stores the key version and an explanation summary.
- Audit events record important state transitions.

## Conflicts and decisions
- Fairness vs accessibility: accessibility and scribe constraints are hard filters; district preference order and application timestamp determine ordering.
- Strict exactly-once delivery is not assumed. The implementation uses idempotent writes and durable queues; consumers must tolerate redelivery.
- Public result release at an exact instant is not implemented. A production implementation would stage an immutable result snapshot and atomically switch a published-version pointer at the configured release time.
- SMS fallback, department delivery guarantees and signed webhook verification are not implemented in this MVP.

## Architecture
One deployable TypeScript API contains candidate, payment, allocation, admit-card, ingestion and scoring modules. PostgreSQL is the system of record. RabbitMQ handles asynchronous admit-card work. A separate worker process consumes the queue. Redis and MinIO are provisioned for cache and object storage extensions.

## Key decisions
1. PostgreSQL transactions and unique constraints protect core identity and deduplication.
2. RabbitMQ durable queue separates slow card generation from request handling.
3. Stable sort by application timestamp then candidate ID makes allocation repeatable.
4. Answer key version is persisted with every result.
5. Simple UI is intentionally secondary to correctness.

## Known limitations
- Payment callback handler is a simulator, not a real gateway reconciliation process. Concurrent callbacks should be strengthened with serializable transaction/conditional update and gateway event IDs.
- Allocation plan is deterministic but currently persists rows in a transaction without a full capacity reservation lock; concurrent allocation runs require a database advisory lock or serializable isolation.
- Allocation currently supports one shift per centre record and does not implement shift-level centre capacity modelling beyond that record.
- Admit cards are represented by card codes; PDF rendering, QR signing and object storage upload remain to be added.
- Sheet answers are JSON payloads; chunked object upload/resume and OCR/manual review are not implemented.
- Scoring does not implement shift normalisation, ranking or atomic result publication.
- Redis and MinIO are provisioned but not yet used by application code.
- Authentication, role-based access control, PII isolation and signed department webhooks remain future work.

## AI use
AI assistance may be used to scaffold and review code. The candidate must personally run tests, inspect generated code, understand every module, and correct issues before submission. Record the actual tools and verification performed before submitting.
