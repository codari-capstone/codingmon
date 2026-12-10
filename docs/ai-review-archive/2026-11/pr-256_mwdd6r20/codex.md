Concurrent submissions spanning KST midnight can corrupt the persisted streak when their updates execute out of chronological order. Backend tests could not be run because Java is unavailable.

Review comment:

- [P2] Handle out-of-order submissions across KST midnight — api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:97-101
  If a submission transaction starts before KST midnight but reaches this update after a transaction started after midnight, its transaction-scoped `now()` makes `t.today` older than `last_active_date`. The older request then resets `streak_days` to 1 and moves `last_active_date` backwards, losing the accumulated streak and making `activeToday` false despite today's submission. An atomic update serializes writes, not transaction dates. Handle older-dated submissions without regressing the stored state, and cover this ordering with a regression test.