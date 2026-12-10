The badge eligibility checks can miss qualifying awards under the existing two-worker judge concurrency, potentially leaving MASTER permanently locked despite completing every published problem.

Review comment:

- [P2] Serialize badge evaluation for each user's completions — api/src/main/java/com/codingmon/api/badge/BadgeRepository.java:72-78
  When `JudgeWorker`'s two slots concurrently finish the same user's last two unsolved published problems, both transactions can evaluate `solvedAllPublished()` before the other commits. Each sees an unsolved problem, so neither awards `MASTER`. Resubmitting cannot recover the badge because already-solved problems no longer trigger this evaluation. The same race can miss aggregate thresholds for `PERSISTENCE` and `INTERMEDIATE`. Serialize same-user completion evaluation before reading these aggregates; `ON CONFLICT DO NOTHING` prevents duplicate awards but does not prevent missed ones.