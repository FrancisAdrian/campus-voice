# Activity 1 — Triage

## Handout exercise: Campus Document Request System

The handout's 15 defects belong to another group's hypothetical Campus Document Request System, not Campus Voice. The following is one defensible 16-hour plan; severity and priority are assessed separately.

| Order | ID | Defect (short) | Severity | Priority | Estimate (h) | Running total (h) | Decision |
| ---: | --- | --- | --- | --- | ---: | ---: | --- |
| 1 | H-01 | Cross-account request access | Critical | P1 | 2 | 2 | Fix |
| 2 | H-04 | Password written to server log | Critical | P1 | 1 | 3 | Fix |
| 3 | H-05 | Missing CSRF protection on request form | Critical | P1 | 2 | 5 | Fix |
| 4 | H-11 | Database stack trace exposes paths/credentials | Critical | P1 | 1 | 6 | Fix |
| 5 | H-09 | Staff queue violates 2-second NFR at 500 rows | Major | P1 | 4 | 10 | Fix |
| 6 | H-07 | Refresh creates duplicate request | Major | P1 | 1.5 | 11.5 | Fix |
| 7 | H-10 | Keyboard focus outlines removed globally | Major | P1 | 0.5 | 12 | Fix |
| 8 | H-06 | Status communicated by color alone | Major | P1 | 1.5 | 13.5 | Fix |
| 9 | H-12 | GET logout can be triggered cross-site | Major | P2 | 1 | 14.5 | Fix |
| 10 | H-13 | Long purpose overflows phone layout | Minor | P3 | 1 | 15.5 | Fix |
| 11 | H-02 | Login heading typo | Trivial | P4 | 0.25 | 15.75 | Fix |
| — | — | **16-hour window boundary** | — | — | — | **15.75 / 16** | **Stop** |
| 12 | H-03 | Monthly report crashes for empty month | Major | P2 | 3 | 18.75 | Defer |
| 13 | H-14 | Queue timestamps are eight hours behind | Major | P2 | 2 | 20.75 | Defer |
| 14 | H-08 | CSV garbles ñ in Excel | Minor | P3 | 2 | 22.75 | Defer |
| 15 | H-15 | Bulk import fails above 1,000 users | Minor | P4 | 5 | 27.75 | Defer |

### Deferred exercise items and Known issues

- **H-03:** Defer the month-end-only report fix because the queue's Must-level performance target and security defects take the remaining time. Record the empty-month 500 as a known issue for that other group's showcase.
- **H-14:** Defer the timezone display correction to the next sprint after notifying staff that queue timestamps are eight hours behind; the current window is exhausted.
- **H-08:** Defer Excel-specific CSV encoding because the issue has a straightforward import workaround and lower showcase impact.
- **H-15:** Defer bulk import because the feature is planned for next semester and is explicitly outside the showcase scope.

No H-01–H-15 issue is recorded as a Campus Voice defect; those defects are from the separate handout scenario.

## Campus Voice defect triage

| ID | CI3 trace | Severity | Priority | Decision |
| --- | --- | --- | --- | --- |
| DEF-002 — Admin access to Guidance items | FR-6, FR-9, UC-5 | Critical | P1 | Fixed and retested; blocks unauthorized sensitive access |
| DEF-004 — precise anonymous timestamp | NFR-4 | Critical | P1 | Fixed and retested; enforces the explicit privacy rule |
| DEF-003 — High urgency not first | UC-5 | Major | P1 | Fixed and retested; protects Guidance triage ordering |
| DEF-005 — report metrics missing | FR-10 | Major | P2 | Fixed and retested; adds the two absent report metrics |
| DEF-001 — account name length bypass | FR-11, NFR-3 | Minor | P3 | Fixed and retested; enforces the documented field limit |

No Campus Voice defect remains deferred. Two environment-based requirement checks remain partial: NFR-1 mobile-data performance and NFR-7 school-hours availability. See [test-cases.md](test-cases.md) and [defect-log.md](defect-log.md). Have a group member review the feature branch before merge.
