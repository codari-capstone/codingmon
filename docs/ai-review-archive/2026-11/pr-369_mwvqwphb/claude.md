contracts/openapi.yaml:3654 — minor — `plan`을 required로 올리고 한도를 "무료 3·프로 30"으로 적었지만 같은 저장소의 서버(`api/.../AiQuota.java`, `app.llm.daily-limit=20`)는 이 PR에서 바뀌지 않아 `plan` 없이 20 한도를 그대로 준다. 계약이 실제 응답과 어긋난 상태로 병합되고, 화면은 `quota?.plan` 체크로 겨우 버티는 구조다(`docs/AI_FEATURES.md:149`도 여전히 20회) — 실패 시나리오: 서버 #321 작업 전 누군가 `gen:api` 타입을 믿고 `quota.plan`을 non-optional로 읽는 코드를 추가하면, 실제 서버 응답에는 `plan`이 없어 `undefined` 비교로 조용히 잘못 분기한다. 최소한 서버가 줄 때까지 `plan`을 optional로 두거나 서버 변경과 함께 올려야 한다.

web/src/features/ai/AiRequest.tsx:129 — minor — 안내 문구의 프로 한도를 서버 값이 아닌 클라이언트 상수 `AI_DAILY.pro`(30)로 고정해 보인다. 이 PR의 테스트 자체가 "서버 전역 한도를 3으로 낮추면 프로도 3이다"를 전제하면서도, 그 상황에서 무료 사용자에게는 여전히 "프로는 하루 30회"를 약속한다 — 실패 시나리오: 운영이 `LLM_DAILY_LIMIT`을 낮춘 상태에서 무료 사용자가 "프로는 하루 30회까지" 안내를 보고 결제했는데 실제로는 그보다 적은 한도를 받아 민원이 된다. 서버가 `AiQuota`에 프로 한도를 함께 주거나, 문구를 숫자 없이("프로로 더 많이") 쓰는 것이 안전하다.

판정: approve 가능
