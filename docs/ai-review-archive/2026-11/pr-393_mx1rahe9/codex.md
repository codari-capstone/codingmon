The button rename is consistent across the UI and tests. The new history contract needs two clarifications before client and server implementations can reliably agree on the empty response and which report appears first.

Full review comments:

- [P2] Specify the empty history response as `{ "reports": [] }` — contracts/openapi.yaml:762-762
  For a user who has never generated a report, this bullet describes a bare `[]`, but the `200` response schema requires a `LearningReportList` object with a `reports` property. A server or mock returning `[]` would leave `data.reports` undefined for the generated client. State the exact empty response here so both sides implement the same shape.

- [P2] Distinguish past dates from dates older than the latest report — contracts/openapi.yaml:759-759
  If yesterday’s report failed and no report was created today, it is both a past-date `FAILED` report and the latest report. The last sentence says to omit it, while the adjacent bullets require it to be the first item. Specify that only `PENDING` or `FAILED` reports *older than the user’s latest report* are omitted; otherwise the selector can disagree with the default detail response.