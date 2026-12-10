The mutation flow can leave stale account controls and retain confirmations across member changes. Success announcements also have an accessibility defect. Tests could not be run because frontend dependencies are not installed.

Full review comments:

- [P2] Handle a failed detail refresh after a successful mutation — web/src/features/admin/MemberActions.tsx:88-90
  If suspension or unsuspension succeeds but the subsequent detail GET fails, `invalidateQueries` still resolves and retains the old cached user. The page suppresses refresh errors when cached data exists, so it displays success alongside the previous status and controls—for example, a newly suspended member has no unsuspend button. Handle refresh failure explicitly and provide a retry instead of silently leaving actionable stale state.

- [P2] Reset action state when the member ID changes — web/src/features/admin/AdminMemberDetailPage.tsx:158-159
  When navigation jumps directly to another cached member detail, such as through browser history, React reuses this unkeyed component without a loading unmount. Its open dialog, suspension reason, and mutation state survive while the handlers switch to the new member ID. A confirmation opened for one member can therefore target another member. Key `MemberActions` by `user.id`, or explicitly reset its member-specific state.

- [P2] Keep the success live region in the accessibility tree — web/src/features/admin/MemberActions.tsx:189-190
  For screen-reader users, `empty:hidden` removes the idle status region from the accessibility tree. Success then exposes and populates it simultaneously, so the message is not reliably announced as a live-region update. This is the only live success feedback because the suspension banner uses `live={false}`. Keep the empty status region accessible rather than hiding it with `display: none`.