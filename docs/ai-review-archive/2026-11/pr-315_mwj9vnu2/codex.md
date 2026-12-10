The detail form can overwrite refreshed server values with stale state and discard unsaved input when a refresh fails. Targeted tests could not run because Vitest is not installed.

Full review comments:

- [P2] Synchronize pristine form fields with refreshed report data — web/src/features/admin/AdminReportDetailPage.tsx:143-144
  When a previously viewed report is reopened after the 30-second stale time, the query initially returns cached data and then refreshes it. These initializers retain the cached status and memo even if another administrator has changed them, while the heading displays the refreshed status. Saving then overwrites the newer server values with stale ones. Update untouched fields when fresh report data arrives while preserving genuinely edited fields.

- [P2] Preserve unsaved input when a background refresh fails — web/src/features/admin/AdminReportDetailPage.tsx:66-66
  If the detail refresh following `REPORT_PROBLEM_DELETED` fails, React Query retains the existing data but also exposes an error. This return unmounts `HandleForm`, discarding the memo that the rejected PUT never saved. Retrying mounts a fresh form from server values, so the administrator loses their draft. Preserve the editor state across background refresh failures and reserve the full-page error replacement for requests without existing data.