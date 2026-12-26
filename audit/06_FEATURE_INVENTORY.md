# Feature Inventory — JunctionOptima

| Feature | Evidence | Status |
|---|---|---|
| Map workspace | React/MapLibre app | Implemented visual prototype |
| GeoJSON import/preview | RailwayExtractor and GeoJSONRenderer | Implemented prototype; no topology validation |
| Overpass extraction | Browser-side public API query | Implemented prototype; source freshness/completeness not guaranteed |
| Junction CRUD | FastAPI POST/GET/PUT/DELETE | Implemented in code; unauthenticated |
| Junction persistence | One SQLAlchemy JSON/JSONB record | Implemented; no normalized rail domain schema |
| Conflict detection | Empty package | Not implemented |
| Train simulation | Empty package | Not implemented |
| Optimization solver | Empty package | Not implemented |
| Dispatch recommendation | One hard-coded UI card | Demo placeholder |
| Marey diagram/KPIs | Frontend components | Visual prototype; no verified time-distance calculations |
| AI helper | Google/Ollama utility | Partial generic integration; no rail-specific constraints |
| Auth/roles | Not found in inspected backend | Not implemented |
| Tests/CI | No test or workflow tree paths found | Not present in inspected tree |

The recommendation card displays a fixed 94% confidence and 5.3-minute savings. These are literals, not measured model output. No recommendation should be represented as safe or operationally feasible.