# Activity 2 — Mutation check

Each deliberate mutation below was made locally, tested with `npm test -- --reporter=verbose`, and immediately restored. No mutation is part of the branch.

| Mutation | Deliberate change | Test that caught it | Result |
| --- | --- | --- | --- |
| M1 — validation boundary | Changed the message maximum from `> 2000` to `> 2001`. | `validates message length: 2001 characters (above maximum)` and `rejects an overlong message and retains the typed text` | Caught: 2 failed, 25 passed. The route returned 303 instead of 400. |
| M2 — ownership query | Changed `byUser` from `user_id = ?` to `user_id != ?`. | `lets a student see their own submission` and `does not expose another student’s submission` | Caught: 2 failed, 25 passed. |
| M3 — privileged route | Replaced the admin/Guidance route guard with `next()`. | `refuses a student access to the admin dashboard` | Caught: 1 failed, 26 passed. The route returned 200 instead of 403. |

At mutation time the suite contained 27 tests; after adding explicit teacher-role coverage, the restored suite passed twice consecutively with 28/28 tests. The captured red-run evidence is recorded here as text; terminal screenshots were not available in this environment and should be added by the group recorder if required by the instructor.
