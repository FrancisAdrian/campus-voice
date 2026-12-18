# Activity 1 — Defect log

CI3 is the source of truth for requirement references and permissions. All findings below were fixed locally and retested against disposable SQLite databases. Severity and priority are separate.

## Summary

| ID | Defect | Severity | Priority | Status |
| --- | --- | --- | --- | --- |
| DEF-001 | Admin account creation accepted names longer than 100 characters | Minor | P3 | Fixed and retested |
| DEF-002 | Admin could view and respond to Guidance-only submissions | Critical | P1 | Fixed and retested |
| DEF-003 | High-urgency Guidance items were not prioritized | Major | P1 | Fixed and retested |
| DEF-004 | Anonymous submissions stored precise timestamps | Critical | P1 | Fixed and retested |
| DEF-005 | Reports omitted resolution rate and average resolution days | Major | P2 | Fixed and retested |

The fixes are on `feature/ci3-traceability`; a group member should review the branch before merge.

## DEF-001 — Account name length bypass

**Traces to:** CI3 input validation rule (maximum 100 characters), FR-11, NFR-3\
**Found by:** Activity 1 boundary test, TC-24

### Initial result

1. Sign in as an admin.
2. POST `/admin/users` with a 101-character name and otherwise valid fields.

**Expected:** HTTP 400, an explicit maximum-length message, no account insertion, and the rejected name retained.\
**Actual:** HTTP 302; the account was accepted despite the form limit.

**Severity:** Minor — account creation accepted a value outside the documented limit.\
**Priority:** P3 — low showcase impact; a shorter name was a workaround.\
**Evidence:** [TC-24-initial.txt](../evidence/TC-24-initial.txt)

### Fix and retest

Added server-side 100-character validation and retained the rejected value. TC-24 now returns 400, shows the error, and inserts no account.

**Location:** [adminController.js](../../controllers/adminController.js)\
**Retest:** [TC-24.txt](../evidence/TC-24.txt)

## DEF-002 — Admin could access Guidance-only submissions

**Traces to:** CI3 FR-6, FR-9, role-permissions table, UC-5 alternate flow
**Found by:** CI3 traceability review of the prior TC-11 result

### Initial result

The prior implementation displayed Safety items on the admin dashboard and allowed admins to open them. The original TC-11 run recorded that Admin saw both Safety and Facilities submissions. CI3 UC-5 explicitly requires an administrator opening a Guidance item to receive HTTP 403, and the role table grants Guidance-only access to that queue.

**Expected:** Admin sees general feedback only; direct detail and response attempts for Guidance items return 403 without changing the item.\
**Actual:** Admin dashboard included Guidance-assigned Safety items, and the detail/respond controller allowed an admin to operate on those records.

**Severity:** Critical — unauthorized access to sensitive Safety and Bullying / Well-being feedback.\
**Priority:** P1 — access isolation is a High-priority functional/security requirement.

### Fix and retest

Scoped the admin dashboard and dashboard summary to `assigned_to = 'admin'`. Detail and response handlers now require the item's assignment to match the current role scope. TC-33 confirms Safety is absent from the admin queue, both direct detail and response return 403, and tracking remains unchanged.

**Locations:** [adminController.js](../../controllers/adminController.js), [feedbackModel.js](../../models/feedbackModel.js)\
**Evidence:** [TC-11-retest.txt](../evidence/TC-11-retest.txt), [TC-33.txt](../evidence/TC-33.txt)

## DEF-003 — High-urgency Guidance items were not prioritized

**Traces to:** CI3 UC-5 main flow, step 2\
**Found by:** CI3 traceability review of the Guidance queue query

### Initial implementation

The Guidance list ordered only by submission time. An older High-urgency concern could appear below a newer Low-urgency item, contrary to UC-5.

**Expected:** High-urgency items appear before lower-urgency Guidance items.\
**Actual:** The queue used `created_at DESC` ordering without an urgency priority.

**Severity:** Major — urgent concerns could be overlooked in routine queue scanning.\
**Priority:** P1 — safety-related urgency should be prioritized before the showcase.

### Fix and retest

Added High-urgency-first ordering for Guidance-assigned feedback, followed by submission time and ID. TC-34 created an older High and newer Low item; the High item appeared first and was resolved by Guidance.

**Location:** [feedbackModel.js](../../models/feedbackModel.js)\
**Evidence:** [TC-34.txt](../evidence/TC-34.txt)

## DEF-004 — Anonymous submissions stored precise timestamps

**Traces to:** CI3 NFR-4\
**Found by:** CI3 privacy traceability review of feedback creation and stored fields

### Initial implementation

Anonymous records used the same ISO timestamp as named feedback, storing hours, minutes, seconds, and milliseconds.

**Expected:** Anonymous records have no user ID or IP address and retain the date only.\
**Actual:** `created_at` contained a precise timestamp even when `user_id` was NULL.

**Severity:** Critical — precise send times can weaken anonymity and enable re-identification.\
**Priority:** P1 — explicit privacy requirement.

### Fix and retest

New anonymous records store `YYYY-MM-DD`; a startup migration strips time from existing anonymous rows. TC-35 verified new HTTP submissions, absence of an IP column, and migration of a legacy timestamp.

**Locations:** [feedbackModel.js](../../models/feedbackModel.js), [db.js](../../config/db.js)\
**Evidence:** [TC-35.txt](../evidence/TC-35.txt)

## DEF-005 — Reports omitted required metrics

**Traces to:** CI3 FR-10\
**Found by:** CI3 reports traceability review

### Initial implementation

Reports displayed totals, status counts, and category counts, but had no resolution-rate or average-days-to-resolve calculation or display.

**Expected:** Include total received, Pending, In Review, Resolved, resolution rate, average days to resolve, and counts by category.\
**Actual:** Resolution rate and average resolution time were absent.

**Severity:** Major — two explicitly required report metrics were unavailable.\
**Priority:** P2 — medium-priority reporting gap; workarounds required manual calculation.

### Fix and retest

Added a resolved/total percentage and mean elapsed days between creation and resolution, scoped to the report role. TC-36 used controlled fixtures (one of two resolved, resolved after two days) and confirmed 50.0% and 2.0 days in the rendered report.

**Locations:** [feedbackModel.js](../../models/feedbackModel.js), [reports.ejs](../../views/reports.ejs)\
**Evidence:** [TC-36.txt](../evidence/TC-36.txt)

## Verification limitations

- NFR-1 was measured on localhost only; standard mobile-data performance remains unverified.
- NFR-7 persistence passed after restart; school-hours availability requires a hosted service and remains unverified.
- The 30-minute session expiry was checked in configuration and the cookie expiry header, not by waiting 30 minutes.
- No cold peer tester or Git-based review has been performed.
