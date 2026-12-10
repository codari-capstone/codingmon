The report-history contract gives conflicting response shapes for the no-reports case. The button rename is consistent across the UI and its tests.

Review comment:

- [P2] Specify the empty history response as `{"reports": []}` — contracts/openapi.yaml:762-762
  For a user with no reports, the operation description says the response is an empty array, but the `200` schema requires a `LearningReportList` object with a `reports` field. A server or mock returning `[]` would leave `data.reports` undefined for a client using the generated types. State the exact empty response as `{"reports": []}` so both sides implement the same shape.