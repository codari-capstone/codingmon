Concurrent rotation can defeat the promised refresh-token family revocation. Java tests could not be run because Java is unavailable in this environment.

Review comment:

- [P1] Serialize family revocation with refresh-token rotation — api/src/main/java/com/codingmon/api/auth/RefreshTokenRepository.java:20-22
  When an old token A is replayed while its successor B is being rotated to C, the per-token locks do not serialize these operations. Under PostgreSQL’s default READ COMMITTED isolation, this UPDATE can start before C commits and wait on B. After rotation commits, B no longer satisfies `revokedAt is null`, while C is invisible to the UPDATE’s original snapshot. Consequently, C remains usable despite detected token reuse, allowing a compromised session to survive family revocation. Serialize rotation and revocation using a common family/user lock, or persist a family-level revocation state checked on every refresh.