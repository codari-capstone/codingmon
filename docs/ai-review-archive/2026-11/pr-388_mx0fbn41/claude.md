web/src/features/ai/HintSteps.tsx:50 — minor — 폭 전환으로 재마운트된 뒤에는 중복 요청만 막고 결과는 잇지 않는다. `reveal.isError`·`reveal.error`(163행)는 새 인스턴스의 로컬 상태라, 이전 인스턴스가 보낸 요청이 실패하면 오류 문구 없이 버튼만 다시 활성화된다(`useMutationState`로 마지막 mutation의 error를 읽으면 해결). — 실패 시나리오: 좁은 화면에서 [2단계 방향 보기] 클릭 → 응답 대기 중 창을 넓혀 HintSteps 재마운트 → 서버가 500 반환 → `revealing`만 false로 바뀌고 role="alert" 문구는 뜨지 않아 사용자는 실패를 모른 채 같은 버튼만 다시 본다

판정: approve 가능
