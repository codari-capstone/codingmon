The history queries match the documented ordering and visibility rules, but the date lookup silently returns a different response than the API contract specifies for an explicitly blank date.

Review comment:

- [P2] Reject blank report dates instead of returning the latest report — api/src/main/java/com/codingmon/api/ai/LearningReportController.java:40-40
  Spring converts `?date=` to `null` for this optional `LocalDate`, so `find` treats an explicitly empty date as omitted. The caller receives the latest report (or a 404 if none exists) instead of the 400 required by `contracts/openapi.yaml`. Distinguish an absent parameter from a supplied value, validate the latter as `YYYY-MM-DD`, and add a controller test covering both cases.