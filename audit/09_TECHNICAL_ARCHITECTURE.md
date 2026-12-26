# Technical Architecture — JunctionOptima

## Current architecture
The frontend is a React/Vite/MapLibre map and GeoJSON preview. The backend is FastAPI with a single junction CRUD router, SQLAlchemy and SQLite/PostgreSQL configuration. A generic AI helper supports Google GenAI or local Ollama. The recommendation card is static.

## Assessment
- This is a geographic CRUD prototype, not a complete digital twin.
- No simulation, conflict detection, timetable engine or optimizer was found.
- The single JSON record is useful for import prototyping but not temporal railway state, constraints or replay.
- Frontend directly calls public Overpass API.
- Backend CORS local-origin restrictions are not API authorization.
- The AI helper defaults to Google provider if configured; no deterministic rail safety validator checks the output.

## Target architecture
1. Authoritative, versioned data for tracks, nodes, edges, platforms, routes, blocks, signals, restrictions, timetables and train characteristics.
2. Event ingestion with source identity, event time, ingest time and quality.
3. Deterministic simulator with replayable inputs.
4. Conflict detector for block, route, platform and headway occupancy.
5. Constrained optimizer that only emits candidates passing hard safety rules.
6. Independent validator separate from optimizer implementation.
7. Decision UI with assumptions, uncertainty, constraint proof and human controller decision.
8. Immutable audit record for source snapshot, simulator/optimizer versions and operator outcome.

AI may summarize verified solver output but must never issue movement authority. No real train or signal control is in scope.