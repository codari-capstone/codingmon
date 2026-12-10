The AI loading indicator and payment-count error handling look sound, but the new payment-card placeholder does not prevent the narrow-screen layout shift it is intended to fix.

Review comment:

- [P2] Reserve the payment card’s full height across count states — web/src/features/admin/AdminDashboardPage.tsx:89-93
  On a narrow dashboard, the pending card reserves space for the short zero-count message. If the payment count then resolves above zero, the longer instructions wrap onto several lines and push the recent reports list down. An admin can already be reading or selecting a report when it moves. Reserve the same height for both descriptions at the current width, and verify that the recent-reports heading stays in place when a delayed positive count arrives.