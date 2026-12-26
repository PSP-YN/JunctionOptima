# Cybersecurity Audit — JunctionOptima

Assessment: preliminary source-level review, not a penetration test or railway safety assessment.

| ID | Severity | Finding | Required response |
|---|---|---|---|
| JO-SEC-01 | Critical | Junction CRUD API is unauthenticated; callers can create/read/update/delete records if network-reachable. | Add authentication, roles, tenant ownership and private network boundary. |
| JO-SEC-02 | High | Generic JSON import has limited domain/size/coordinate validation. | Strict schema, file limits, topology invariants and sandboxed parsing. |
| JO-SEC-03 | High | Public Overpass query has no visible rate limit, cache, response-size cap or provenance store. | Proxy/cache, quota, source/time provenance and validation. |
| JO-SEC-04 | High | No audit trail for junction edits/deletes or recommendation decisions. | Append-only event history and operator identity. |
| JO-SEC-05 | Critical for operational claims | No railway safety constraint engine exists. | Keep recommendations demo-only until independent validator and safety case. |
| JO-SEC-06 | Medium | Google GenAI helper can send prompt data externally. | Explicit opt-in, minimisation and provider/privacy review. |
| JO-SEC-07 | Medium | Tracked __pycache__ binaries pollute source and supply-chain review. | Remove compiled artifacts and enforce ignore rules. |
| JO-SEC-08 | High | No test/CI pipeline visible in recursive tree. | Add tests, CI, migration validation and dependency policy. |

Threat assets include railway topology, timetable, movement data, disruption records and dispatch alternatives. Do not connect the prototype to operational signalling or train control.