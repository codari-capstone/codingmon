Visibility changes leave learner-facing caches stale, and errors from previous actions can obscure the current outcome. Tests could not be run because Vitest is not installed.

Full review comments:

- [P2] Invalidate learner-facing caches after visibility changes — web/src/features/admin/PublishTab.tsx:67-71
  If an administrator previously visited the public list or problem detail, publishing or unpublishing leaves those cached responses untouched. Returning within the configured 30-second freshness window therefore shows the old version, omits a newly published problem, or displays an unpublished problem without refetching. Invalidate `['problem', problemId]` and `['problems']` alongside the admin keys, as the existing problem-save flow already does.

- [P2] Clear the previous action's error when switching actions — web/src/features/admin/PublishTab.tsx:117-117
  For a problem with a published version and a draft, a failed publish followed by unpublish leaves `publish.error` populated. This expression consequently displays the old publish failure even if unpublish succeeds, and hides the actual unpublish error if that request also fails. Reset the other mutation when starting an action, or track only the latest action's error, so the displayed outcome matches the request just completed.