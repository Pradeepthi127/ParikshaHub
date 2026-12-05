# Demo payloads

Start infrastructure and the API first. Create a candidate:

```json
{"fullName":"Demo Candidate","email":"demo@example.test","dob":"2002-01-01","district1":"Hyderabad","district2":"Rangareddy","district3":"Medchal","disability":false,"needsScribe":false}
```

Use the returned candidate `id` for the payment callback:

```json
{"candidateId":"CANDIDATE_ID","gatewayRef":"gw-demo-001","status":"SUCCESS"}
```

Create a centre:

```json
{"name":"Hyderabad Centre 1","district":"Hyderabad","shift":1,"capacity":100,"accessible":true,"scribeSlots":10}
```

Then call `POST /api/allocations/run`, queue admit card generation for an allocated candidate, create a key, upload an answer sheet and call scoring. See README endpoint list.
