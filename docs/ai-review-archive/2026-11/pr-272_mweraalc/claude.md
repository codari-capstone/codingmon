web/src/features/ai/AnalysisPanel.tsx:147 — major — 조회(GET) 응답의 `quota`를 캐시에 반영하지 않아, 요청 시점에 센 값(remaining 0)이 실패 뒤에도 남아 계약상 허용되는 재시도 버튼을 잘못 끈다 — 실패 시나리오: 남은 횟수 1에서 [AI 분석]을 누르면 POST 202 응답의 quota(remaining 0)가 캐시에 들어가고, 폴링 GET이 FAILED(UNAVAILABLE, completedAt 있음)와 함께 quota remaining 1(계약: FAILED는 세지 않음)을 돌려줘도 무시된다. `outOfQuota`가 true가 되어 [다시 시도]가 비활성화되고 "20회를 다 썼어요"가 표시되며, 새로고침 전까지 재시도할 수 없다.

web/src/features/ai/analysisQuery.ts:67 — minor — 사용자별 캐시 키 `['ai-quota']`가 `adoptSession`(session.ts:47-61)의 제거 목록에 빠져 있어 세션 교체 시 이전 사용자의 한도가 남는다 — 실패 시나리오: 공용 PC에서 A의 세션이 만료된 뒤(로그아웃 없이) B가 로그인해 30초(staleTime) 안에 오답 결과 화면을 열면 A의 remaining이 그대로 보이고, A가 0이었다면 B의 [AI 분석] 버튼이 비활성화된 채 "다 썼어요"가 뜬다.

web/src/features/ai/analysisQuery.ts:104 — minor — 분석 캐시는 `cancelQueries`로 늦은 조회의 덮어쓰기를 막으면서 quota 캐시는 막지 않아, 떠 있던 GET /ai-quota가 POST 응답 값을 덮을 수 있다 — 실패 시나리오: 페이지 진입 직후 ai-quota 조회가 느린 상태에서 [AI 분석]을 누르면 POST 응답(remaining N-1)을 setQueryData한 뒤 먼저 나갔던 GET(remaining N)이 늦게 도착해 캐시를 N으로 되돌린다. 이후 FAILED가 되면 실제보다 1 많은 남은 횟수가 표시된다.

web/src/features/ai/AnalysisPanel.tsx:153 — minor — 429 본문의 `quota`를 검증 없이 캐시에 넣고(analysisQuery.ts:110) `RESETS_AT.format(new Date(resetsAt))`를 호출하므로, resetsAt이 없거나 파싱 불가면 렌더 중 RangeError가 던져져 패널이 아니라 결과 화면 전체가 오류 경계로 떨어진다 — 실패 시나리오: 서버가 429 응답에 `quota: { limit, used, remaining: 0 }`처럼 resetsAt을 빠뜨리면 `new Date(undefined)`가 Invalid Date가 되고 `Intl.DateTimeFormat#format`이 "Invalid time value"를 던져 채점 결과까지 사라진다("이 패널의 오류는 패널 안에서 끝난다"는 설계와 어긋남).

web/src/features/ai/AnalysisPanel.tsx:98 — minor — `FAILURE_TEXT[analysis.failureReason ?? 'INTERNAL']`은 null만 받치고 알 수 없는 값은 받치지 않아 undefined가 상태 문구로 들어간다 — 실패 시나리오: 서버가 계약에 새 failureReason 값을 추가해 배포하면 FAILED 분석의 live region이 빈 문자열이 되어 실패 사실 자체가 안내되지 않고 [다시 시도] 버튼만 남는다.

판정: 수정 필요
