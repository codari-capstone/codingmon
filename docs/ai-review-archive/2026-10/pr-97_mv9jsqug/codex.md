A concurrent old-password login can retain access after reset, violating the global logout guarantee. Java tests could not be run because Java is unavailable in the environment.

Review comment:

- [P1] Coordinate password resets with concurrent login issuance — api/src/main/java/com/codingmon/api/auth/PasswordResetService.java:75-76
  If a login reads the old password before reset but `AuthTokenService.issue()` runs after this revocation, it creates an unrevoked refresh token: issuance neither locks the user nor rechecks its version. Although the initial access token has the old version, `refresh()` accepts that refresh token and issues an access token with the new version, preserving access authenticated with the old password. Serialize login issuance with resets and reject issuance when the authenticated password/version has changed.