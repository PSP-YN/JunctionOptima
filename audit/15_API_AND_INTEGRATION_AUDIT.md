# API and Integration Audit — JunctionOptima

## Current API
- POST /junctions/: create a generic junction document.
- GET /junctions/: list records.
- GET /junctions/{junction_id}: retrieve record.
- PUT /junctions/{junction_id}: update document.
- DELETE /junctions/{junction_id}: delete record.
- GET /: service welcome message.

No simulation, conflict, optimization, recommendation or train/timetable API routes were found in the inspected backend.

## Integrations
- OpenStreetMap Overpass API is called directly from the browser for viewport rail elements.
- Generic AI helper supports Google Generative AI or Ollama.
- No official railway infrastructure or movement data source is connected.

## Risks
- CRUD routes have no auth, role, tenant ownership or rate limiting.
- List endpoint has user-controlled skip/limit without an explicit maximum cap.
- PUT accepts arbitrary dictionaries for metadata/nodes/edges/conflict_zones; semantic validation is minimal.
- DELETE is permanent and has no audit/soft-delete behavior.
- Overpass requests have no visible application-side cache, quota or source snapshot.
- AI helper may send prompts to external provider; explicit opt-in and data review are needed.
- No API tests, idempotency, contract tests or live integration acceptance were found.