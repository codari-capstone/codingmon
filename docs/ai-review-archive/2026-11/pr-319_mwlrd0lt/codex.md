The new account actions can retain state across members and leave account controls stale after successful mutations. Success feedback also has an accessibility defect.

Full review comments:

- [P2] Expose failures when refreshing the mutated account — web/src/features/admin/MemberActions.tsx:88-90
  If suspension or unsuspension succeeds but the subsequent detail GET fails, `invalidateQueries` resolves by default while retaining the old account data. The detail page suppresses refresh errors when cached data exists, so a successfully suspended account still shows the suspend button without an unsuspend action or retry control. Surface a retryable refresh failure or reconcile the cached account state after the mutation.

- [P2] Key the action component by member ID — web/src/features/admin/AdminMemberDetailPage.tsx:158-160
  When history navigation changes `:id` to another cached member, React reuses this component without passing through the loading screen. The suspension reason, open dialogs, and mutation state therefore survive the member change, while their handlers now target the new `user.id`. A confirmation or reason started for one member can consequently be applied to another. Add `key={user.id}` or reset all member-specific state when the ID changes.

- [P2] Keep the empty success live region exposed — web/src/features/admin/MemberActions.tsx:189-190
  For screen-reader users, `empty:hidden` removes this status region from the accessibility tree until success text appears. Revealing and populating a live region simultaneously is not reliably announced, defeating the adjacent comment's intent; the suspension banner also explicitly disables live announcements. Keep the empty status region exposed rather than applying `display: none`.