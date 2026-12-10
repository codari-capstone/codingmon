The save flow can restore stale form values after a successful update when the follow-up refresh fails, allowing subsequent saves to undo that update.

Review comment:

- [P2] Preserve the draft when the post-save refresh fails — web/src/features/admin/AdminReportDetailPage.tsx:176-179
  If the PUT succeeds but the subsequent detail GET fails, `invalidateQueries` still resolves because refetch errors are swallowed by default. Clearing the draft then restores the cached pre-save status and memo while displaying a successful-save message. A subsequent save can unknowingly overwrite the successful update with those stale values. Clear the draft only after a successful detail refresh, or update the cached detail with the accepted values first.