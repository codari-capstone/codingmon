Dashboard error recovery leaves failed report counts unavailable after a successful retry. Component tests could not be run because web dependencies are not installed.

Review comment:

- [P2] Handle and retry failed dashboard count queries — web/src/features/admin/AdminDashboardPage.tsx:85-86
  If the initial requests exhaust their retries during a temporary server failure, clicking “다시 시도” refetches only `recent`. The three count queries remain failed, leaving the main card showing `–` even after recent reports recover. If only a count request fails, no error or retry control appears at all. Surface count-query failures and provide a retry that refreshes those queries too.