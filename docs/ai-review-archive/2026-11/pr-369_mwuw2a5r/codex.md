A configurable global quota can trigger an upgrade offer that the server will not honor. Once plan-specific quotas are enabled, the checkout flow can also leave a newly upgraded user seeing the exhausted free allowance.

Full review comments:

- [P2] Gate the upgrade offer on eligibility, not the quota number — web/src/features/ai/AiRequest.tsx:64-64
  `AiQuotaService.status()` returns the deployment-wide `LLM_DAILY_LIMIT` for every non-admin user. If that setting is `3`, this condition shows the offer to existing Pro subscribers and tells free users that upgrading will raise their limit to 30 when it will remain 3. Gate the offer on an explicit server signal that the user is eligible for a higher quota; a numeric match alone cannot distinguish a free-plan limit from a global limit.

- [P2] Invalidate the AI quota after a successful upgrade — web/src/features/ai/AiRequest.tsx:131-131
  With plan-specific quotas enabled, a user who follows this link, upgrades, and returns to the same submission within the query client's 30-second freshness window can still see the upgrade offer and a disabled AI button. `CheckoutPage` updates only `SUBSCRIPTION_KEY` on success, so the panel reuses the exhausted free quota. Invalidate `AI_QUOTA_QUERY_KEY` on successful checkout so returning to the submission fetches the new allowance.