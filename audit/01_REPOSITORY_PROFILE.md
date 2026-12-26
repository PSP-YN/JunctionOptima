# Repository Profile — JunctionOptima

Audit snapshot: 26 December 2026 (Asia/Kolkata). Public repository, main branch. Recursive tree: 112 paths, not truncated. Portfolio score: 66/100 as a relative opportunity score.

JunctionOptima is described as a railway-junction digital twin and dispatch decision-support product. The proposed value is to model infrastructure, train movements, timetable constraints and conflict zones, then rank explainable recovery options during disruption.

Stack observed: FastAPI, SQLAlchemy, Pydantic, SQLite/PostgreSQL configuration, React 19, Vite, TypeScript and MapLibre. A provider helper supports Google Generative AI or local Ollama. Docker Compose provisions PostgreSQL, backend and frontend.

Observed backend areas: junction CRUD routes, one Junction model and generic JSON schema, database session/config, and a generic AI helper. Simulation, optimization, recommendation and conflict-detection packages contain only initializer files in the tree. Frontend has map, GeoJSON, conflict/KPI/Marey/recommendation components. Tracked Python __pycache__ binaries are also present.

The repository currently demonstrates a geographic map/GeoJSON prototype and basic junction CRUD. It does not yet demonstrate a functioning train simulation or dispatch optimizer. This is a targeted remote review; no builds/tests/runtime acceptance were run.