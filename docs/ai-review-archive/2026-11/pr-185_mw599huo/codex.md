Account deletion can resurrect password-reset authority against a replacement account and can fail through a deadlock with judge completion. Java tests could not be run because no JDK is installed.

Full review comments:

- [P1] Bind reset certificates to the original account identity — api/src/main/java/com/codingmon/api/auth/MyAccountService.java:111-115
  If an account is deleted and re-created with the same email before an old reset JWT expires, that JWT can reset the replacement account. `PasswordResetService` identifies the account using only email and `tokenVersion`, while new users start at version 0. Deleting `email_tokens` does not invalidate these stateless certificates, so even an already-consumed version-0 certificate becomes usable again. Bind reset certificates and the reset update to the immutable user ID.

- [P2] Handle the lock inversion with judge completion — api/src/main/java/com/codingmon/api/auth/MyAccountService.java:115-115
  If withdrawal overlaps the first judged submission for a problem, this delete can deadlock with `JudgeRepository.complete`. Completion locks the submission and then inserts statistics, requiring a foreign-key lock on the user; withdrawal locks the user and then waits for the submission through `ON DELETE CASCADE`. PostgreSQL can abort withdrawal, returning 500 and rolling back account deletion. Coordinate the lock order with judge completion or retry the entire withdrawal transaction on deadlock.