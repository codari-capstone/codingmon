web/src/features/ai/analysisQuery.ts:104 — minor — adoptQuota가 끊은 quota 조회가 있으면 항상 invalidate해 다시 받게 바꿨는데, 결과 화면은 AiRequest의 quota 쿼리가 늘 활성이고 분석 폴링(queryFn 77행)이 응답마다 adoptQuota를 부르므로 폴링과 quota 조회가 겹칠 때마다 취소·재발송이 반복된다 — 실패 시나리오: PENDING 분석을 1초 간격으로 폴링하는 동안 /ai-quota 응답이 1초보다 늦으면 매 폴링마다 quota 요청이 취소되고 새로 나가 분석이 끝날 때까지 quota 조회가 한 번도 완료되지 않고 요청만 쌓인다(보통 지연에서도 분석 응답이 먼저 오는 마운트마다 quota GET이 1회 추가된다)

web/src/features/ai/HintSteps.tsx:60 — minor — lockedByClick이 한 번 true가 되면 다른 오류가 오기 전까지 되돌아가지 않아, 사용자가 누르지 않은 뒤의 재잠금에도 effect가 포커스를 안내 문단으로 옮긴다 — 실패 시나리오: 무료로 2단계를 눌러 403을 받아 안내로 포커스가 간 뒤 다른 탭 결제로 잠금이 풀려 힌트를 더 열고, 같은 마운트에서 다시 받은 분석이 maxHintLevel 1(구독 종료)로 오면 planLocked가 다시 true가 되어 사용자가 다른 곳을 읽는 중에 포커스가 안내로 끌려간다

web/src/features/ai/analysisQuery.ts:16 — minor — 힌트 단계 수가 HINT_LEVELS(여기)와 HINT_STEPS.length(HintSteps.tsx 13행) 두 곳에 있고, 잠금 판단(hintPlanLocked)은 revealedHintLevel을, 다음 단계 버튼(HintSteps 46~47행)은 hints.length를 기준으로 삼아 같은 화면의 두 분기가 다른 값으로 계산된다 — 실패 시나리오: 응답의 hints 길이와 revealedHintLevel이 어긋나면(예: revealedHintLevel 1, hints 2개) 잠금 안내는 1단계 기준으로, 버튼은 2단계 기준으로 그려져 '3단계 보기' 버튼과 '프로에서 열 수 있어요' 안내 중 어느 쪽이 뜨는지가 계약 외 상태에 좌우된다

판정: approve 가능
