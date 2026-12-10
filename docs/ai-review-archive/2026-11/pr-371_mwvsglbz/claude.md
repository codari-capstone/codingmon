코드·계약·테스트 대조를 마쳤고, 결과를 정리한다.

api/src/main/java/com/codingmon/api/ai/AiQuota.java:19 — major — 주석은 "contracts의 maxHintLevel"·`quota.plan`을 말하지만 `contracts/openapi.yaml`의 `AiQuota`에는 `plan`이, `SubmissionAnalysis`에는 `maxHintLevel`이 없고 힌트 엔드포인트에 403 `HINT_PLAN_REQUIRED`도 없으며 `limit` 설명은 여전히 "20(`LLM_DAILY_LIMIT`)"이다(`web/src/api/schema.d.ts`도 그대로) — 실패 시나리오: 웹이 계약 타입대로 `revealedHintLevel + 1`만 보고 무료 사용자에게 2단계 버튼을 보여 주면 서버가 계약에 없는 403을 돌려주고, 화면은 이를 처리할 코드도 `maxHintLevel`도 없어 오류로만 보인다
api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:222 — major — 이 PR의 핵심 동작(프로 한도 `daily-limit-pro`, `usedToday`의 `since` 필터로 구독 시작 전 행 제외, 무료 강등 뒤 전체 집계, 403 `HINT_PLAN_REQUIRED`)을 확인하는 테스트가 하나도 없다(테스트 디렉터리에 `HINT_PLAN`·`isForbidden`·`daily-limit-pro`·`proSince` 없음). 바뀐 테스트는 무료 1단계 성공만 남겼다 — 실패 시나리오: `greatest(t.day, coalesce(...))` 조건이나 `plan`→`limit` 매핑이 뒤바뀌어도 CI가 통과해, 프로 사용자가 무료 한도 3회에 막히거나 무료 사용자가 30회를 쓰는 회귀를 배포 뒤에야 안다
api/src/main/java/com/codingmon/api/ai/AnalysisService.java:68 — minor — 분석 요청 한 번에 `claimWithin`과 `view→quota.status`가 `subscriptions.proSince`를 각각 불러 구독 행을 두 번 읽고 `usedToday`를 세 번 실행한다. `claimWithin`이 판정한 `plan`·`proSince`를 응답 만들기에 넘기면 조회 하나를 줄일 수 있다 — 실패 시나리오: 잠금을 기다리는 사이 구독 상태가 바뀌면 429 응답의 `quota.plan`과 성공 응답의 `quota.plan`이 같은 요청 안에서 서로 다른 시점 값을 담는다

판정: 수정 필요
