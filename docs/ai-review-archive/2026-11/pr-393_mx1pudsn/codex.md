The history contract gives conflicting instructions for two reachable cases: an older report still in progress and a user with no reports. Resolving both will let the backend and client implement the same behavior.

Full review comments:

- [P2] Exclude older pending reports as well as failed ones — contracts/openapi.yaml:759-759
  A report started just before UTC midnight can still be `PENDING` when the user requests the next day's report. Saying that only older `FAILED` reports are omitted would include both rows, but `LearningReportListItem.status` allows only the first item to be `PENDING`. Specify one filter: always include the newest report, and include an older report only if it is `COMPLETED`.

- [P2] Specify the empty history response as `{"reports": []}` — contracts/openapi.yaml:762-762
  For a user who has never created a report, the endpoint description promises an empty array, but the `200` response schema requires a `LearningReportList` object with a `reports` property. A server or mock returning `[]` would leave `data.reports` undefined for clients generated from the schema. State the exact empty response as `{"reports": []}`.