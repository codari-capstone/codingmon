Out-of-order submissions spanning midnight can permanently undercount an otherwise uninterrupted streak. The latest-date guard prevents date regression but does not preserve the correct streak length.

Review comment:

- [P2] Count late pre-midnight submissions in the streak — api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:99-102
  If the first submission for day D reaches this update after a submission for D+1, the newer transaction resets the streak because `last_active_date` is still D-1. The delayed transaction then takes the `>=` branch and contributes nothing. For example, a 10-day streak followed by submissions on both subsequent days can become 1 instead of 12, while the week calendar correctly marks both days active. Reconcile the streak when a delayed submission fills the preceding day while keeping `last_active_date` monotonic; subsequent same-day submissions cannot repair this cached count.