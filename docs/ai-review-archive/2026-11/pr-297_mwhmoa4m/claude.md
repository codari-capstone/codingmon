Confirmed the main issue; compiling the findings now.

web/src/features/landing/LandingPage.tsx:487 — major — ProblemPreview가 세션을 알기 전(useAuth isLoading)에도 문제 목록을 받아 와 ProblemListPage와 같은 캐시 키(['problems', {sort,page,size}])에 비로그인 응답을 심는다. ProblemListPage는 바로 이 문제 때문에 `enabled: !isSessionLoading`으로 막아 두었고(ProblemListPage.tsx:48-62), adoptSession의 removeQueries는 로그인 경로에서만 돈다 — 실패 시나리오: 로그인한 사용자가 `/`를 새로 고침하면 access token이 메모리에서 사라진 상태에서 `/api/problems`가 Authorization 없이 나가 solveStatus가 없는 200 응답이 캐시된다. [문제 풀러 가기]로 `/problems`에 가면 staleTime 30초 동안 그 응답을 재사용해 '풀이 상태' 열이 전부 '—'로 보이고, 상태 필터도 결과가 비어 보인다.
web/src/features/landing/LandingPage.tsx:353 — minor — Button의 accent 변형은 "축하·보상 순간에만, 한 화면에 하나"(components/ui/button.tsx:25-27)인데 랜딩은 주 CTA(히어로·하단)에 두 번 쓴다 — 실패 시나리오: 디자인 시스템 규칙과 어긋나 배지 축하 창(BadgeCelebrator)이 랜딩 위에 뜨면 같은 화면에 accent 버튼이 셋이 되어 강조가 분산된다.
web/src/features/landing/LandingPage.tsx:489 — minor — 불러오는 중에도 `problems.length === 0`으로 구역을 통째로 숨겨, 명세(LAND-03 "불러오지 못하면 숨김")와 달리 로딩 중에도 사라지고 응답 뒤 끼어들며 레이아웃이 뛴다 — 실패 시나리오: 느린 네트워크에서 사용자가 '어떻게 동작하나요' 아래 FAQ를 읽는 중 문제 카드 4장이 그 위로 삽입돼 읽던 위치가 밀린다.
web/src/features/landing/LandingPage.test.tsx:93 — minor — '불러오지 못하면 숨긴다' 테스트는 두 번째 요청이 **시작**된 시점(calls === 2)에 region 부재만 확인하는데, 로딩 중에도 region은 원래 없으므로 ProblemPreview를 아예 렌더하지 않아도 통과한다 — 실패 시나리오: 실패 시 구역을 숨기는 분기가 깨져도(예: error 때 빈 카드 섹션을 그리도록 회귀) 이 테스트는 그대로 통과한다.
판정: 수정 필요
