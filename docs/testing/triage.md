# Triage Exercise

The fifteen defects below are from the handout's Campus Document Request System exercise. The team has 16 hours across three developers. Severity and priority are recorded separately.

## Ordered Fix List

| Order | ID | Defect | Severity | Priority | Estimate (h) | Running total (h) | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | H-01 | Cross-account request access by changing URL id | Critical | P1 | 2 | 2 | Fix |
| 2 | H-04 | Failed login writes typed password to server log | Critical | P1 | 1 | 3 | Fix |
| 3 | H-05 | Request form has no CSRF token | Critical | P1 | 2 | 5 | Fix |
| 4 | H-11 | Database failure exposes full stack trace and DB user | Critical | P1 | 1 | 6 | Fix |
| 5 | H-12 | Logout is a GET link usable by an image tag | Critical | P1 | 1 | 7 | Fix |
| 6 | H-03 | Monthly report crashes for a month with no requests | Major | P2 | 3 | 10 | Fix |
| 7 | H-09 | Staff queue takes 9 seconds for 500 requests | Major | P2 | 4 | 14 | Fix |
| 8 | H-07 | F5 after submit files a duplicate request | Major | P2 | 1.5 | 15.5 | Fix |
| 9 | H-10 | Stylesheet removes focus outlines | Major | P2 | 0.5 | 16 | Fix |
| 10 | H-06 | Status is shown by colour alone | Major | P2 | 1.5 | 17.5 | Defer |
| 11 | H-14 | Queue timestamps are 8 hours behind | Minor | P3 | 2 | 19.5 | Defer |
| 12 | H-13 | Long purpose pushes phone table off screen | Minor | P3 | 1 | 20.5 | Defer |
| 13 | H-08 | ñ is garbled in Excel CSV export | Minor | P3 | 2 | 22.5 | Defer |
| 14 | H-02 | Login heading says "Registar Office" | Trivial | P4 | 0.25 | 22.75 | Defer |
| 15 | H-15 | Bulk import over 1,000 rows fails | Trivial | P4 | 5 | 27.75 | Defer |

The 16-hour line is after H-10. The ordered work totals 27.75 hours, so 11.75 hours are deferred.

## Deferral Reasons and Known Issues

| ID | Reason deferred | Known-issues entry |
| --- | --- | --- |
| H-06 | Accessibility is important, but the 16-hour window is already committed to data exposure, CSRF, crash, performance, duplicate-submit, and focus fixes. | Status pills rely on colour in some views; the text label is not yet consistently exposed. |
| H-14 | Incorrect timezone is visible but does not lose or expose data and has a limited month-end impact. | Staff queue timestamps can be eight hours behind Philippine time. |
| H-13 | The phone layout issue is inconvenient, but there is a workaround by scrolling horizontally. | Long purposes can push the request table beyond the phone viewport. |
| H-08 | The CSV encoding issue affects Excel users and is limited to names with ñ. | Names containing ñ can appear garbled when the CSV is opened in Excel. |
| H-02 | The heading typo is cosmetic and has no effect on function or security. | The login heading reads "Registar Office". |
| H-15 | Bulk import is planned for next semester and is not shown at the showcase. | Bulk import fails for files over 1,000 rows. |

## Triage Rationale

Critical/P1 defects come first because they expose data or credentials, allow cross-site actions, or make the system unusable. Major/P2 defects follow because they break core workflows or required accessibility/performance behavior. Minor/P3 and Trivial/P4 defects are deferred when the 16-hour line is reached.
