The patch blocks historical-version browsing and can unintentionally save edits when retrying version history. It also leaves public caches and expired-session state inconsistent after relevant requests.

Full review comments:

- [P1] Keep tab navigation outside the disabled fieldset — web/src/features/admin/AdminProblemFormPage.tsx:206-209
  For historical-version URLs and VALIDATING problems, this fieldset disables the tab buttons along with the inputs. A direct visit is therefore stuck on basic information, preventing administrators from inspecting the statement, limits, or starter code. Disable the editable controls without disabling tab navigation.

- [P2] Make the version-history retry button non-submitting — web/src/features/admin/VersionsTab.tsx:34-34
  When the versions request fails with a retryable error, `ErrorState` renders a `Button` without `type="button"`. This component is now inside the problem form, so clicking Retry also submits the form and saves any pending edits—potentially changing a published problem immediately. Make the retry control explicitly non-submitting or place it outside the form.

- [P2] Invalidate public problem queries after published edits — web/src/features/admin/AdminProblemFormPage.tsx:121-122
  If an administrator recently viewed a public problem and returns after saving a published edit, `['problem', id]` and `['problems']` remain fresh under the 30-second stale time. The public screens consequently reuse the old statement, title, or tags despite the successful save; mounted screens have no automatic refresh afterward. Invalidate the affected public query keys when the saved status is PUBLISHED.

- [P2] Clear the session when detail or version reads return 401 — web/src/features/admin/AdminProblemFormPage.tsx:149-150
  If the session expires while the cached user still identifies an administrator, a failed detail/version request only renders this error. The API refresh code clears the token but not the user query, so `RequireAuth` continues treating the user as authenticated and never redirects to login. Apply `forgetSessionIfUnauthorized` to these read errors as well as mutation errors, as the existing administrator list does.

- [P3] Handle RETIRED explicitly in the save notice — web/src/features/admin/labels.ts:61-61
  When only text changes on a problem whose latest version is RETIRED, the server updates that version in place and returns RETIRED. This fallback nevertheless reports that the changes were saved to a draft, incorrectly implying a draft exists. Handle RETIRED explicitly or use status-neutral wording.