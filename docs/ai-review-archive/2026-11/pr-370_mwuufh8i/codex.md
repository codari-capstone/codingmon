The proposed specifications give conflicting answers about when an administrator can open a hint and direct the pricing page to advertise a history restriction that neither plan has. Both can be corrected in the specifications before implementation.

Full review comments:

- [P2] Show the same history window for both plans on the pricing page — docs/feature-spec.md:268-268
  PRICE-04 gives both plans full learning history, but this sentence keeps “recent 30 days” on the Free card and “full history” on Pro. A learner comparing plans would be told they need to upgrade to see older submissions, and the [terms](web/src/features/legal/TermsPage.tsx#L144-L145) point to that page for the actual limits. Specify full history for both plans or remove history from the comparison.

- [P2] Define the hint rejection by maxHintLevel rather than plan — contracts/openapi.yaml:1451-1452
  An administrator without a subscription has `plan: FREE` but [`maxHintLevel: 3`](contracts/openapi.yaml#L3642-L3648). After opening level 1, their level-2 request is therefore allowed by the schema but described here as a 403. Define `HINT_PLAN_REQUIRED` as a request for a **new** level above `maxHintLevel`, and use the same condition in AI-04 so the UI does not show an upgrade prompt to an entitled administrator.