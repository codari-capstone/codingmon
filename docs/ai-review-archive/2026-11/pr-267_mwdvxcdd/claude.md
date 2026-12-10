web/src/api/schema.d.ts:1727 — major — `unlockedBadges`가 필수 필드로 생성되면서 `web/src/mocks/fixtures/history.ts`의 `pastSubmission()`이 `SubmissionResult` 타입으로 이 필드 없는 객체 리터럴을 반환해 `tsc -b`가 TS2741로 실패한다(fixture 미수정) — 실패 시나리오: web CI(`.github/workflows/web-ci.yml`, `web/**` 변경 시 실행)의 "타입 검사" 단계가 실패해 병합 조건을 못 채운다
contracts/openapi.yaml:2935 — minor — `unlockedBadges`를 `required`로 올렸지만 `api/`에는 이 필드를 주는 코드가 전혀 없어, 생성 타입이 실서버 응답과 달리 "항상 배열"이라고 보장한다 — 실패 시나리오: 프론트가 계약대로 `result.unlockedBadges.length > 0`으로 축하 창을 띄우면 현재 서버 응답에서 `undefined.length`로 결과 화면이 깨진다
docs/feature-spec.md:222 — minor — "이전 기록" 규칙이 맞힌 수 기반 배지 중 `HARD_SOLVER`(어려움 1개)를 빠뜨리고 "보통·중급자·마스터"만 열거해, 나머지("기능 뒤 제출부터")에 묶이는지 모호하다 — 실패 시나리오: 기능 전에 어려움 문제를 맞힌 사용자가 기능 후 처음 맞힐 때 HARD_SOLVER를 받는지 서버·화면 구현자가 다르게 해석한다
docs/feature-spec.md:220 — minor — 연속 배지는 11절대로 채점 불가 제출도 세는데, "채점이 끝날 때 확인"이 `JUDGE_ERROR`로 끝난 제출도 포함하는지 적지 않았고 openapi도 "아직 채점 중이면 빈 배열"만 적었다 — 실패 시나리오: 3일째 유일한 제출이 채점 불가로 끝나면 연속 카드는 3일째인데 STREAK_3 지급 여부가 구현마다 갈린다
docs/feature-spec.md:220 — minor — "제출의 채점이 끝날 때 확인"(모든 제출)과 222행 "다음에 문제를 처음 맞힐 때 받을 수 있다"(첫 정답만)가 지급 트리거를 다르게 말한다 — 실패 시나리오: 관리자가 비공개로 내려 조건이 제출 없이 참이 된 MASTER를, 이미 맞힌 문제에 틀린 재제출을 내도 받는지 아닌지 구현마다 갈린다
docs/feature-spec.md:206 — minor — INTERMEDIATE의 하한(쉬움 20·보통 10·어려움 2)이 고정값이라 공개 문제 수가 그보다 적으면 영구히 받을 수 없는 배지가 되는데 화면은 조건 문구만 보여 준다 — 실패 시나리오: 공개 어려움 문제가 1개뿐인 동안 누구도 중급자를 받을 수 없고 사용자는 이유를 알 수 없다
판정: 수정 필요
