# Operations

## Local topology
Docker Compose runs PostgreSQL, Redis, RabbitMQ and MinIO. Run API and worker as separate Node processes. Scale workers by starting additional `npm run worker -w backend` processes.

## Monitoring
Track API latency/error rate, queue depth, consumer acknowledgement rate, failed jobs, database connection saturation, payment callback duplicates, allocation counts vs capacity, sheet ingestion rates and result query latency.

## Failure response
- RabbitMQ unavailable: API returns an error for enqueue operations; client may retry with the same request identity.
- Worker termination: unacknowledged RabbitMQ messages are redelivered after connection closure.
- PostgreSQL unavailable: API operations fail rather than acknowledging unpersisted state.
- Queue backlog: scale worker replicas and apply back-pressure; do not drop jobs.

## Capacity and cost
No production benchmark has been run for this MVP. Do not claim load-test numbers. A production estimate requires measured workload, cloud region, retention, SMS pricing and availability targets. Result-day serving should use a precomputed immutable read model behind a CDN/cache, not the scoring service.
