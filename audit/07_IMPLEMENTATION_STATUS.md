# Implementation Status — JunctionOptima

| Area | Status | Evidence / caveat |
|---|---|---|
| Frontend map UI | Implemented prototype | MapLibre and local GeoJSON preview; not operational acceptance |
| OSM extraction | Implemented prototype | Direct Overpass request from browser |
| Junction CRUD | Implemented in code | Four routes; no auth or tenant access |
| Persistence | Partial | One junction JSON document |
| Railway domain model | Incomplete | No normalized routes, blocks, trains, signals, platform or timetable model observed |
| Conflict detection | Not implemented | Empty package |
| Simulation | Not implemented | Empty package |
| Optimization | Not implemented | Empty package |
| Recommendations | Placeholder | Hard-coded confidence and savings values |
| AI | Partial helper | Google provider is default; Ollama optional |
| Authentication | Not implemented | CRUD routes have no auth dependencies |
| Tests and CI | Not present in inspected tree | None executed |
| Production readiness | Not ready | No validated model or railway safety case |
| Commercial readiness | Not established | No operator sponsor or paid pilot verified |