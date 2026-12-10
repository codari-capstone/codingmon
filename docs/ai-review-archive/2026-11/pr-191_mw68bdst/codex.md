Valid analysis text containing long unbroken tokens can break the responsive results layout. Focused tests could not run because Vitest is not installed in the workspace.

Review comment:

- [P2] Wrap unbroken text in AI explanations — web/src/features/ai/AnalysisPanel.tsx:27-27
  If a fact or guess quotes a long identifier or unspaced output, `whitespace-pre-wrap` does not break that token. The mobile grid can consequently expand beyond the viewport, while desktop text overflows the AI column. The summary paragraph has the same issue. Apply `overflow-wrap:anywhere` to the generated prose so valid analysis responses remain contained within the responsive layout.