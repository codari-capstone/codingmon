리뷰 대상 코드 대조를 마쳤고, 발견 항목을 정리합니다.

web/src/features/subscription/MySubscriptionPage.tsx:121 — minor — 페이지가 창을 강제로 닫을 때 ChangeCycleModal의 close()가 불리지 않아 agreedTo가 남고, ACTIVE 동안 모달이 마운트된 채라 같은 terms로 다시 열면 동의 칸이 미리 체크되어 확인 버튼이 바로 켜진다 — 실패 시나리오: 연간 바꾸기 확인 중 응답을 잃음 → 재조회로 nextCycle=YEARLY가 들어와 landed 처리·강제 닫힘 → 띠의 [바꾸기 취소] → 다시 [연간으로 바꾸기]를 열면 동의 없이 바로 바꿀 수 있다
web/src/features/subscription/useSubscriptionAction.ts:87 — minor — 모든 오류에서 구독을 invalidate하는데, 재조회까지 실패하면 페이지의 `else if (error)` 분기가 카드 전체를 ErrorState로 바꿔 모달·오류 문구가 사라지고 changeOpen은 true로 남아 재시도 성공 시 모달이 저절로 다시 열린다 — 실패 시나리오: 서버 장애 중 [연간으로 바꾸기] 확인 → PUT 실패로 모달에 오류 표시 → 재조회 GET도 실패(retry 1) → 카드가 ErrorState로 교체 → [다시 시도] 성공 → 모달이 사용자 조작 없이 다시 열린다
web/src/features/subscription/SubscriptionActions.tsx:47 — minor — landed 판정이 agreed=true일 때만 성립해, 띠의 [바꾸기 취소](agreed=false)가 서버에 반영됐는데 응답만 잃은 경우에는 띠는 사라지면서 카드 아래에 실패 오류가 그대로 뜬다 — 실패 시나리오: nextCycle=YEARLY 상태에서 [바꾸기 취소] 클릭 → 네트워크 오류 → 재조회로 nextCycle=null → 띠는 없어졌는데 "잠시 후 다시 시도해 주세요" 오류가 남아 사용자가 취소가 안 된 것으로 오해한다
web/src/features/subscription/SubscriptionActions.tsx:269 — minor — 409로 창을 닫는 경로는 성공 경로와 달리 포커스를 플랜 이름으로 옮기지 않아, 닫힘 애니메이션 뒤 opener(연 버튼)로 포커스가 돌아간 다음 재조회로 그 버튼이 언마운트되면 포커스가 body로 떨어진다 — 실패 시나리오: 다른 탭에서 해지 → 이 탭에서 주기 바꾸기 확인 → 409 → 모달 닫히며 [연간으로 바꾸기]에 포커스 → 재조회로 CANCEL_SCHEDULED가 되어 버튼이 사라지고 키보드 사용자의 포커스가 사라진다
판정: approve 가능
