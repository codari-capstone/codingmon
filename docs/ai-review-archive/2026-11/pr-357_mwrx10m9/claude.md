리뷰 확인을 마쳤습니다. 계약(openapi)·서버 로직·Radix 포커스 동작과 대조한 결과를 정리합니다.

web/src/features/mypage/MyWithdrawPage.tsx:59 — minor — `error`가 캐시된 `data`보다 우선해, 성공한 응답을 이미 들고 있어도 배경 재조회가 실패하면 "프로 구독 중이라면" 경고로 바뀐다(`staleTime: 0`이라 마운트 때마다 재조회한다). `data`가 있으면 그 `plan`으로 판단하고 `error`는 `data`가 없을 때만 보는 편이 맞다 — 실패 시나리오: 무료 회원이 /me/subscription을 먼저 열어 FREE가 캐시된 뒤 /me/withdraw로 오면 캐시로 안내가 안 뜨다가, 재조회가 일시적 500을 받는 순간 "프로 구독 중이라면 구독도 바로 끝나요" 경고가 나타난다.
web/src/features/subscription/SubscriptionActions.tsx:915 — minor — `s.nextCycle && s.nextCycle !== s.cycle` 조건이 915·982·1125행과 MySubscriptionPage의 `canChangeCycle`에 네 번 흩어져 있다. 한쪽만 고치면 버튼 노출·창 닫힘·띠 표시가 어긋난다 — 실패 시나리오: 계약이 바뀌어 `nextCycle === cycle`도 '바꾼 것'으로 다루게 되면 `canChangeCycle`만 고쳐도 PlanActions 버튼과 NextCycleBand는 옛 조건으로 남아 창은 닫히는데 버튼은 그대로 보인다.
판정: approve 가능
