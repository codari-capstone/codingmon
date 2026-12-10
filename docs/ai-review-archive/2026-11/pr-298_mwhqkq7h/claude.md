검증을 마쳤습니다. 결과를 정리합니다.

web/src/features/ai/AiRequest.tsx:87 — minor — 리셋 시각 타이머가 `dataUpdatedAt`에만 다시 걸려, 타이머가 띄운 재조회가 실패하면(오류는 dataUpdatedAt을 바꾸지 않음) 다음 타이머가 걸리지 않아 이 PR이 고치려는 '꺼진 버튼 + 지난 시각 안내' 상태가 그대로 남음. `errorUpdatedAt`을 의존성에 넣거나 effect+setTimeout 대신 quota 쿼리의 `refetchInterval`로 두면 단순해짐 — 실패 시나리오: 결과 화면을 켜 둔 채 09:00 KST가 지나 invalidateQueries가 돌지만 그 요청과 retry 1회가 5xx로 끝남 → data는 remaining 0·지난 resetsAt 그대로, deps 불변으로 effect 미실행, refetchOnWindowFocus가 false라 사용자가 새로고침할 때까지 [AI 분석]이 꺼진 채 "…에 다시 쓸 수 있어요"가 남음

판정: approve 가능
