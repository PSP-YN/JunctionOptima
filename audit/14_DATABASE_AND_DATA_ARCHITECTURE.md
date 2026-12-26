# Database and Data Architecture — JunctionOptima

## Current schema
One SQLAlchemy Junction model has junction_id primary key, name, generic JSON/JSONB data and timestamps. Pydantic shape includes junction_id, name, metadata, nodes, edges and optional conflict_zones.

## Missing entities
Stations, topology versions, tracks, nodes/edges, routes, signals, block sections, platforms, route locks, train services, rolling stock, timetables, movement events, possessions, temporary restrictions, conflicts, simulation runs, optimizer candidates, feasibility proofs and operator decisions were not observed as normalized entities.

## Recommendations
- Preserve original GeoJSON/JSON import as immutable source artifact with content hash, source and timestamp.
- Validate and parse into normalized topology; preserve source snapshot for replay.
- Use PostgreSQL constraints/indexes for route and time-range occupancy.
- Version timetable/topology and attach each simulation to immutable inputs.
- Separate observed train events from simulated state.
- Use migration tooling; Base.metadata.create_all currently runs at module import and is not a controlled production migration process.
- Define data retention and access scope for sensitive operations data.

No database was queried or modified.