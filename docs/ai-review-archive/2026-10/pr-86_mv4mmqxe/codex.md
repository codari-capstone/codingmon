The new list can overwrite a history-restored URL with a pending search, and JSON errors can lose their HTTP-specific handling. Full test execution was unavailable because dependencies are not installed.

Full review comments:

- [P2] Restore the search draft on same-keyword history navigation — web/src/features/problems/ProblemListPage.tsx:49-54
  If a user selects a difficulty, types a search term, and presses Back within the 300 ms debounce, both history entries still have an empty keyword. This effect therefore leaves the draft unchanged, and the pending debounce replaces the restored `/problems` entry with `?keyword=...`. Handle Back/Forward navigation independently of keyword changes and cancel the pending draft, while preserving it for ordinary checkbox changes.

- [P2] Preserve HTTP status when a JSON error body omits it — web/src/features/problems/problemsQuery.ts:20-21
  For an RFC 9457 response without the optional body `status` field—for example, HTTP 401 with `{"title":"Unauthorized"}`—this branch throws the object unchanged and loses `response.status`. Consequently, `toUserMessage` displays a generic retryable error instead of the login or permission message. Preserve the HTTP status for object error bodies too, while retaining their problem-detail fields.