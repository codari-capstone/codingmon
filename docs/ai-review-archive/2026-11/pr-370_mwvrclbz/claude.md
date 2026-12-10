contracts/openapi.yaml:3672 — minor — `AiQuota`가 세는 기준을 `docs/AI_FEATURES.md` 8절에 맡기는데, 그 절(149행)과 `docs/database-schema.md` 62행은 여전히 "하루 20회·`LLM_DAILY_LIMIT`·오늘(UTC) 만들어진 행 수"라 새로 쓴 "프로는 구독 시작 뒤만 센다"와 어긋난다 — 실패 시나리오: 구현자가 계약이 가리킨 8절·DB 문서를 따라 UTC 하루 전체 행을 세면, 결제한 날 무료로 쓴 3회가 프로 30회에 들어가 계약(그날 무료로 쓴 횟수와 상관없이 30회로 시작)과 다른 `remaining`을 준다

contracts/openapi.yaml:3576 — minor — `maxHintLevel`·`plan`을 `required`에 더했지만 생성 파일 `web/src/api/schema.d.ts`는 다시 만들지 않았다(기존 파일은 변경 전 계약 문구와 글자 그대로 일치해 동기화 관례가 있음). 목 `web/src/mocks/handlers.ts:318-319`의 `AiQuota`에는 `plan`이 없다 — 실패 시나리오: 다음 사람이 `npm run gen:api`를 돌리면 `plan`·`maxHintLevel`이 없는 목 응답과 화면 타입이 `typecheck`에서 실패하고, 돌리지 않으면 화면은 "지금은 20(`LLM_DAILY_LIMIT`)"인 옛 계약을 계속 본다

docs/feature-spec.md:88 — minor — AI-04의 고정 문구 '2·3단계 힌트는 프로에서 열 수 있어요'를 "2단계 버튼 자리에" 보이게 했지만, 같은 줄과 `openapi.yaml:3648`은 프로 때 연 힌트를 무료가 된 뒤에도 보여 주고 `revealedHintLevel ≥ maxHintLevel`이면 다음 단계 버튼을 안내로 바꾼다 — 실패 시나리오: 프로에서 2단계까지 열고 무료가 된 사용자는 2단계가 열려 보이는데 3단계 버튼 자리에 "2·3단계 힌트는 프로에서 열 수 있어요"가 떠 이미 보이는 2단계를 못 여는 것처럼 읽힌다

docs/feature-spec.md:268 — minor — "#321 적용 전까지는 모든 사용자가 하루 20회"라는 단서를 지웠지만 코드는 그대로다(`api/src/main/resources/application.properties:70` `LLM_DAILY_LIMIT:20`, `AnalysisService.revealHint`에 요금제 검사 없음). `web/src/features/pricing/plans.ts:4`는 지운 단서를 "(PRICE 절 끝)"으로 가리켜 참조가 끊어진다 — 실패 시나리오: 명세만 읽은 QA가 무료 계정으로 2단계 힌트를 열어 403을 기대하지만 서버는 200으로 열고, 4회째 분석도 429 없이 성공해 명세와 실제가 다르다고 보고한다

docs/feature-spec.md:266 — minor — PRICE-04는 "제출 기록·학습 리포트 등 그 밖의 기능은 두 플랜이 같다"고 하면서, 요금제 화면(`web/src/features/pricing/plans.ts:60,80,111`)은 '최근 30일 학습 기록'·'전체 기간 학습 기록'을 플랜 차이로 광고하고 268행이 이를 "안내로만 있다"고 인정한다 — 실패 시나리오: 프로를 결제한 사용자가 '전체 기간 학습 기록'을 유료 혜택으로 받았다고 믿지만 무료 사용자도 같은 것을 보므로, 비교표와 실제 제공 기능이 다르다는 환불·문의로 이어진다

판정: 수정 필요
