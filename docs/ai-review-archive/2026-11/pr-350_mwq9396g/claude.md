web/src/features/result/SubmissionResultPage.test.tsx:287 — minor — 이 PR로 결과 화면에 "(준비 중)" 버튼이 더는 렌더되지 않아 `/준비 중/` 부재 단언이 항상 참인 죽은 검사가 됐고, 채점 중에 새로 생긴 '다음 문제' 링크가 없다는 단언은 빠져 있다 — 실패 시나리오: 누군가 `nextActions`의 `verdict === null` 조기 반환을 지워 채점 중에도 '다음 문제' 링크가 뜨게 해도 이 테스트는 그대로 통과한다
판정: approve 가능
