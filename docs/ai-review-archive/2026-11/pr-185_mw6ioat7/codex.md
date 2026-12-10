The new withdrawal flow can reactivate consumed password-reset certificates against a re-created account. Runtime tests could not be run because Java is unavailable.

Review comment:

- [P1] Bind password-reset certificates to an immutable user ID — api/src/main/java/com/codingmon/api/auth/MyAccountService.java:116-117
  If a user withdraws and re-registers the same email within a reset certificate's 10-minute lifetime, an old certificate with `tokenVersion=0` can reset the replacement account—even if that certificate was already consumed. New accounts start at version 0, while `PasswordResetService.reset` and `UserRepository.resetPassword` check only email and version; deleting `email_tokens` does not invalidate signed certificates. Include the original user ID in reset certificates and the update predicate so credentials for a deleted account cannot affect its replacement.