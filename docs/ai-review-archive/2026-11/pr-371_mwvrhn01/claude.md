마지막으로 확인한 결과를 정리해 리뷰를 출력한다.

api/src/main/java/com/codingmon/api/ai/AnalysisService.java:94 — major — 새 403 `HINT_PLAN_REQUIRED`가 `contracts/openapi.yaml`의 revealHint 응답(1444~1505행, 400·401·404·409만 있음)에 없고, 웹 `useRevealHint`는 409만 처리한다 — 실패 시나리오: 무료 사용자가 1단계를 연 뒤 화면의 "2단계 방향 보기" 버튼(HintSteps.tsx는 `revealed < 3`이면 늘 보여 줌)을 누르면 계약에 없는 403을 받고, 화면은 상태를 다시 맞추지 않아 버튼이 그대로 남은 채 오류 문구만 반복된다
api/src/main/java/com/codingmon/api/ai/AiQuota.java:19 — major — 주석이 "contracts의 maxHintLevel"을 가리키지만 `contracts/openapi.yaml`에는 `AiQuota.plan`(3652행)도 `SubmissionAnalysis.maxHintLevel`(3567행 required 목록)도 없고 `limit` 설명은 여전히 "20(`LLM_DAILY_LIMIT`)"이다. `web/src/api/schema.d.ts`도 그대로다 — 실패 시나리오: 계약 기준으로 만든 클라이언트는 `plan`·`maxHintLevel`을 모르니 무료 플랜 힌트 상한을 화면에 반영할 수 없고, 계약을 다시 생성하면 `web/src/mocks/handlers.ts`의 `mockQuota`(plan 없음)가 타입 검사에서 깨진다
api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:222 — minor — 이 PR이 추가한 동작(무료 2단계 요청 시 403, 프로 한도 30, `anchor_at` 이후만 세는 `since` 필터, 응답의 `quota.plan`)을 검증하는 테스트가 없다. 기존 3단계 루프를 1단계 한 번으로 줄였고, AnalysisControllerTest는 사용자를 모두 프로로 바꿔 무료 경로가 사라졌다 — 실패 시나리오: `usedToday`의 `greatest(..., coalesce(cast(:since ...)))`나 `revealHint`의 403 분기가 잘못 바뀌어도 어떤 테스트도 실패하지 않는다

판정: 수정 필요
