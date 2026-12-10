web/src/features/ai/AiRequest.tsx:64 — minor — 무료 플랜 판별을 서버 응답의 `limit`과 화면 상수 `AI_DAILY.free`(3)의 일치에만 기대어, 서버의 단일 설정값(`app.llm.daily-limit=${LLM_DAILY_LIMIT:20}`, 아직 플랜별 구분 없음)과 암묵적으로 결합된다 — 실패 시나리오: 운영에서 `LLM_DAILY_LIMIT=3`으로 낮추면(또는 #321 서버 적용 시 무료 한도를 3이 아닌 값으로 정하면) 프로 구독자에게도 '프로는 하루 30회까지 쓸 수 있어요 · 요금제 보기'가 뜨거나, 반대로 무료 사용자에게 안내가 영영 뜨지 않는데 테스트·타입 어느 쪽도 이를 잡지 못한다.

판정: approve 가능
