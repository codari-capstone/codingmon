The new retry rule depends on a subscription cutoff the client cannot observe, so a valid quota rejection can be hidden. The feature spec also prescribes upgrade prompts and pricing claims that do not match what the user can buy or unlock.

Full review comments:

- [P2] Expose the quota window used to decide whether a retry is free — contracts/openapi.yaml:3685-3686
  An abandoned analysis created today before an upgrade costs a new use to retry, while one created after payment does not. `AiQuota` exposes `resetsAt` but not the effective start of that window. At zero remaining uses, `web/src/features/ai/AiRequest.tsx:54-69` therefore enables Retry for both and suppresses the 429 for the pre-upgrade result. Expose the effective window start or a per-result retry eligibility flag so the client can distinguish the two.

- [P2] Avoid offering a new subscription while payment is pending — docs/feature-spec.md:88-88
  A user awaiting first-payment confirmation can have `AiQuota.plan: FREE` and a locked second hint. The same is true after the paid period ends during a pending, cancelled renewal. AI-04 sends both users to pricing with “Start Pro,” but PRICE-03 only offers “View my subscription” there; neither user can start the purchase the hint promises. Keep the hint locked, but direct these users to their pending subscription instead of offering an upgrade.

- [P2] Advertise the same history period that both plans provide — docs/feature-spec.md:268-268
  PRICE-04 makes full history available on both plans, but this instruction retains “last 30 days” versus “full history” as a reason to upgrade. Those strings appear in both the plan cards and the comparison table in `web/src/features/pricing/plans.ts`; a customer comparing plans would be told they need Pro to see records they can already access. Specify full history for both plans or remove that comparison.

- [P3] Hide the hint upgrade prompt once all three hints are open — docs/feature-spec.md:88-88
  AI-04 says to show the same upgrade prompt after a downgrade without excluding users who already opened level 3. For those users there is no next hint to buy. Match the explicit condition in `contracts/openapi.yaml:3648-3649`: show the prompt only when `maxHintLevel <= revealedHintLevel < 3`, and keep the completed state when all three are visible.