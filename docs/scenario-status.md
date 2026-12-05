# Scenario status (honest implementation matrix)

| Assessment scenario | Status | Notes |
|---|---|---|
| 1 Duplicate payment callback | Partial | Unique candidate payment and duplicate-success guard; concurrency/reconciliation hardening needed |
| 2 Deterministic centre allocation | Partial | Stable ordering, capacity/accessibility filters; concurrent run locking needed |
| 3 Centre cancellation/reallocation | Not implemented | |
| 4 Admit card worker recovery | Partial | Durable queue and idempotent upsert; dead-letter/backoff policy needs work |
| 5 Priority photo regeneration | Not implemented | |
| 6 Download status/read model | Not implemented | |
| 7 Duplicate sheet upload | Partial | Unique batch/checksum constraint |
| 8 Human review queue | Not implemented | |
| 9 Objection fee/refund | Not implemented | |
| 10 Revised key and rescoring | Partial | Versioned keys and scoring endpoint; shift normalisation not implemented |
| 11 Scoring worker crash recovery | Not implemented | |
| 12 Timed atomic publication | Not implemented | |
| 13 Notification fallback | Not implemented | |
| 14 Corrected published revision | Not implemented | |
| 15 Late attendance | Not implemented | |
| 16 Corrupt sheet isolation | Not implemented | |
| 17 Event schema versioning | Not implemented | |
| 18 Merit-list rebuild | Not implemented | |
