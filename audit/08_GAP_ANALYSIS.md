# Gap Analysis — JunctionOptima

## P0 — Data, safety and trust
- JO-P0-01: CRUD API is unauthenticated. Do not expose publicly or store sensitive operational infrastructure data until authentication, roles and tenant/project scope exist.
- JO-P0-02: Simulation and optimization packages are empty; the current UI recommendation is hard-coded.
- JO-P0-03: Generic JSON junction data is insufficient for routes, block occupancy, platforms, headways, signals, route locking, speed limits, possessions and operating restrictions.
- JO-P0-04: No hard safety constraint engine or independent validation exists. Railway movement recommendations require deterministic and independently reviewed rule enforcement.
- JO-P0-05: OSM supports visualization but is not authoritative railway topology or signalling data.

## P1 — Engineering foundations
- Build versioned domain schema and validated topology import.
- Implement deterministic event-based train simulator.
- Add route/block/platform/headway conflict detection.
- Implement optimization only after simulator validation; return constraint proofs and infeasibility reasons.
- Add auth, role-based access, audit history, tests, CI and controlled migrations.
- AI may explain verified solver output but must not create or waive movement safety rules.

## P2 — Pilot
- Engage railway operations/signalling experts.
- Replay historical disruption scenarios and calibrate against source data.
- Obtain a railway operator data partner.
- Validate in offline replay and shadow mode; no real train or signalling control.