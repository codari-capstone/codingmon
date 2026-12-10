The duplicate screen-reader announcement is a minor accessibility regression. No blocking correctness issues were identified.

Review comment:

- [P3] Announce each evidence label only once — web/src/features/ai/AnalysisPanel.tsx:33-33
  When a screen-reader user reads an evidence group in order, the badge exposes `실행 결과` or `코드 분석` as text, then the list announces the same label again. Keep `aria-label` so users who jump directly to the list hear its kind, but hide the redundant badge text from assistive technology.