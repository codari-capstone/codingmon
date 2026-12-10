리뷰 마무리 중이다. 확인한 내용으로 결과를 정리한다.

web/src/features/admin/AdminMembersPage.tsx:74 — minor — `status` 쿼리를 마운트 때 한 번만 상태로 복사해, 이후 주소가 바뀌어도 탭이 따라가지 않는다. 같은 화면에서 `paymentNeedsCancel`은 주소를 매 렌더마다 읽어 헤더 링크·뒤로 가기에 반응하므로(81~86행) 두 진입 파라미터의 동작이 어긋난다 — 실패 시나리오: 대시보드 '정지 중인 회원' 카드로 `/admin/members?status=SUSPENDED`에 들어와 '정지' 탭을 본 뒤 상단 메뉴 '회원'(`/admin/members`, AppHeader.tsx:32)을 누르면 라우트 컴포넌트가 그대로 마운트된 채 주소만 바뀌어 탭이 여전히 '정지'로 남아 링크가 먹지 않은 것처럼 보인다. 반대로 '전체' 탭으로 바꿔도 주소에는 `?status=SUSPENDED`가 남아 새로 고치면 다시 '정지' 탭으로 돌아간다.

판정: approve 가능
