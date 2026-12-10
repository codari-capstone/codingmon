The editor can silently discard in-progress edits, and several error paths prevent normal recovery or session redirection. Tests could not be run because frontend dependencies are absent from the read-only checkout.

Full review comments:

- [P2] Preserve edits made while a save or refetch is pending — web/src/features/admin/AdminProblemFormPage.tsx:102-105
  If an administrator saves and continues typing before the follow-up GET completes, this unconditional reset replaces those newer edits with the previously submitted values. Only the save button is disabled during the request; the inputs remain editable. A changed background response can similarly overwrite a dirty form. Distinguish initial hydration from subsequent refreshes and preserve edits made after submission.

- [P2] Keep the editor visible when a background refresh fails — web/src/features/admin/AdminProblemFormPage.tsx:165-166
  If saving succeeds but the subsequent detail refetch fails, TanStack Query retains the existing data alongside the error. This branch nevertheless removes the entire editor and its save confirmation. No retry callback is provided, and window-focus refetching is disabled globally, so the administrator cannot recover here without leaving or reloading the page. Handle background failures inline when data already exists and provide a refetch action.

- [P2] Clear the session when version-list loading returns 401 — web/src/features/admin/VersionsTab.tsx:32-34
  If the session expires after the editor loads and the administrator then opens the versions tab, a final 401 only renders an error here. The parent's unauthorized handler observes the detail and individual-version queries, not this version-list query, so the cached user remains authenticated and RequireAuth does not redirect to login. Apply `forgetSessionIfUnauthorized` to this query's error as well.

- [P2] Keep version-list retry controls outside the disabled fieldset — web/src/features/admin/AdminProblemFormPage.tsx:257-261
  When viewing a version or a VALIDATING problem, the enclosing fieldset is disabled. If the version-list request fails, its ErrorState retry button inherits that disabled state and cannot be clicked, even though retrying does not modify the problem. Move this read-only tab outside the disabled fieldset, or restrict disabling to editable controls.