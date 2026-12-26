# Risk Register — JunctionOptima

| ID | Risk | Severity | Mitigation |
|---|---|---|---|
| JO-R01 | Unauthenticated modification of rail topology | Critical | Auth, RBAC, tenant boundary and audit. |
| JO-R02 | Static demo recommendation represented as real output | Critical | Remove/label mock values; bind results to reproducible run. |
| JO-R03 | Unsafe train movement or dispatch recommendation | Critical | Formal hard constraints, independent validator and domain safety review. |
| JO-R04 | Incomplete OSM data treated as authoritative | High | Authorized source data, provenance and operator verification. |
| JO-R05 | Simulation not calibrated to real operations | High | Historical replay, scenario coverage and error bounds. |
| JO-R06 | Optimizer fails under complex disruption | High | Infeasibility detection, fail-safe abstention and bounded solver time. |
| JO-R07 | Operational data leakage | High | Tenant access, encryption, retention and incident response. |
| JO-R08 | External model invents rail advice | High | AI explanation-only boundary; deterministic constraint validator. |
| JO-R09 | Long procurement cycle / no buyer | High | Design partner and funded pilot before expansion. |
| JO-R10 | Committed binaries and dependency drift | Medium | Remove pycache, lockfiles, CI and SBOM. |

Risk levels preliminary; railway safety assessment required.