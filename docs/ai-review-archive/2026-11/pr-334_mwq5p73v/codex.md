The contract permits payment retries to reuse billing keys that the cleanup worker will subsequently delete. This lifecycle conflict should be resolved before implementation.

Review comment:

- [P2] Prevent retries from reusing keys queued for deletion — contracts/openapi.yaml:797-799
  If a timed-out first payment is later marked failed by `Transaction.Failed`, its billing key is queued for deletion but remains valid at PortOne. Retrying the original POST before cleanup runs passes step 1 and can successfully start a subscription with that same key, because no active subscription or pending payment remains. The existing queue entry then deletes the new subscription's renewal credential, causing its next renewal to fail. Require an atomic check that rejects queued keys before reuse, or safely cancel their queued deletion.