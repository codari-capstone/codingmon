확인을 마쳤다. 추가 조회 없이 결과를 정리한다.

contracts/openapi.yaml:3344 — minor — 계약은 ADMIN에게 `limit`·`remaining` null을 약속하지만 같은 저장소의 서버(api/.../AiQuota.java의 `int limit`, AiQuotaService.status에 role 분기 없음)는 바뀌지 않아 계약과 실제 응답이 어긋난다 — 실패 시나리오: 병합 뒤 관리자 계정이 실제 서버에서 분석을 20회 쓰면 여전히 `remaining: 0`과 429를 받고, 웹의 '한도 없이 써요' 분기는 서버 PR이 들어오기 전까지 닿지 않는 코드로 남는다
web/src/mocks/handlers.ts:312 — minor — mockQuota에 admin 분기를 넣었지만 analysisView(322)·코드 리뷰 뷰(360)는 여전히 `mockQuota()`로 비관리자 quota를 응답에 싣는다 — 실패 시나리오: 목 모드에서 관리자(id 2)로 오답 화면을 열면 '한도 없이 써요'가 보이다가, [AI 분석]을 누르면 adoptQuota가 응답의 `{limit: 20, remaining: 19}`로 캐시를 덮어 '19 / 20회'로 바뀌고, 20회 뒤에는 관리자인데도 버튼이 꺼진다
docs/AI_FEATURES.md:149 — minor — 계약 `AiQuota` 설명이 근거로 가리키는 AI_FEATURES.md 8절은 여전히 '사용자당 하루 20회'만 적고 관리자 예외가 없다(feature-spec.md만 갱신) — 실패 시나리오: 서버 구현자가 계약이 가리키는 8절을 기준으로 한도 로직을 만들면 관리자 예외를 빠뜨린다
판정: approve 가능
