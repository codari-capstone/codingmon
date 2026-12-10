web/src/features/ai/AnalysisPanel.test.tsx:14 — minor — `@/app/queryClient`를 9행(createQueryClient)과 14행(POLL_INTERVAL_MS)에서 두 번 import한다. 한 줄로 합칠 수 있다 — 실패 시나리오: 동작 영향은 없지만 import 정리·모듈 경로 변경 시 한쪽만 고쳐져 남는 중복이다.

판정: approve 가능
