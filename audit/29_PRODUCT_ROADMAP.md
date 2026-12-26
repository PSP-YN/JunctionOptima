# Product Roadmap — JunctionOptima

## Phase 0 — Secure and label the prototype
- Secure CRUD API.
- Remove hard-coded recommendation confidence/savings or label as static mock.
- Version data sources and provenance.
- Remove tracked pycache artifacts.
- Add backend/frontend tests and CI.

## Phase 1 — Domain foundation
- Build validated rail topology model.
- Import an authorized/licensed junction dataset.
- Add train, route, block, platform, timetable and movement event entities.
- Select one junction and one disruption scenario with railway domain experts.

## Phase 2 — Deterministic simulator
- Implement movement/event transitions.
- Reproduce known historical operating scenarios.
- Calibrate delay propagation/headway rules against source data.
- Preserve deterministic replay.

## Phase 3 — Conflict and optimization
- Detect resource/time occupancy conflicts.
- Define hard safety constraints, independent validator and infeasibility output.
- Rank feasible alternatives and compare delay outcomes.
- Shadow mode only; controller remains decision authority.

## Phase 4 — Operator pilot
- Secure data partnership and safety review.
- Offline replay, then non-actuating shadow mode.
- Cybersecurity, reliability, performance, accessibility and support programme.

No direct signal control, interlocking control, autonomous dispatch or movement authority in this roadmap.