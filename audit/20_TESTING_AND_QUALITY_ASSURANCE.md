# Testing and QA — JunctionOptima

The recursive tree search found no test files or CI workflow paths.

Audit-session results:
- Backend tests: NOT RUN; no test files observed.
- Frontend typecheck/build/lint: NOT RUN.
- Docker Compose start: NOT RUN.
- PostgreSQL schema validation: NOT RUN.
- GeoJSON/Overpass acceptance: NOT RUN.
- Simulation/optimization: no implementation found to test.
- Railway expert acceptance: NOT RUN.

Required tests:
1. Malformed/incomplete GeoJSON, coordinate bounds and oversized payloads.
2. Topology: disconnected edges, duplicate nodes, route loops and invalid platform references.
3. Source provenance and map freshness.
4. CRUD auth, tenant isolation and input validation.
5. Deterministic simulation replay against curated historical scenarios.
6. Conflict checks for blocks, routes, platforms, headways and possessions.
7. Optimizer candidate must pass hard safety constraints.
8. Independent validator rejects unsafe/infeasible output.
9. Performance under representative node/edge/train counts.
10. Accessibility and low-bandwidth frontend.

No performance SLA or safety claim is supported by this audit.