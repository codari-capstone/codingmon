web/src/features/problems/ProblemListPage.tsx:38 — minor — 비로그인 상태에서도 `status` 필터를 서버로 보내고 `hasActiveFilter`에 세지만 `ProblemFilters`는 풀이 상태 섹션을 숨긴다. 클라이언트가 `isAuthenticated`가 false일 때 `status`를 비우면 서버의 미확정 동작(무시 vs 400)에 기대지 않아도 된다 — 실패 시나리오: 비로그인 방문자가 공유된 `/problems?status=SOLVED`를 열면 현재 MSW 환경에서 목록이 2건으로 좁혀지고 "조건에 맞는 문제 2개"와 초기화 링크만 보이며 어떤 필터가 걸렸는지 보여 주는 컨트롤이 화면에 없다. 서버가 400을 택하면 화면 전체가 오류 상태가 된다.

web/src/features/problems/ProblemTable.tsx:44 — minor — 정렬 열 머리 버튼이 `size="sm"`(h-7, 28px)이라 저장소가 다른 모든 조작 요소에 적용한 44px 터치 영역(min-h-11) 규칙을 벗어난다 — 실패 시나리오: 모바일에서 '번호'·'난이도' 머리를 눌러 정렬하려는 사용자가 28px 높이 버튼을 빗겨 눌러 정렬이 바뀌지 않는다.

web/src/features/problems/ProblemTable.tsx:69 — minor — 주석은 "셀 전체를 누를 수 있게 둔다"고 하지만 Link가 인라인 요소라 실제 클릭 영역은 제목 글자만이다. 셀 전체를 클릭 영역으로 만들려면 Link를 block으로 늘리거나 주석을 고쳐야 한다 — 실패 시나리오: 짧은 제목('편집 거리') 행에서 셀의 빈 공간을 누르면 아무 일도 일어나지 않아 사용자가 행이 비활성이라고 오해한다.

web/src/app/router.tsx:3 — minor — `ProblemsLayout`을 정적 import하므로 `ProblemFilters`와 그 의존(`problemsQuery`, `provisional`, `labels`, `problemListParams`, react-query 호출)이 모두 진입 번들에 들어간다. 다른 모든 화면은 lazy 청크인데 `/problems` 전용 사이드바만 진입 비용을 늘린다. 레이아웃 라우트도 `lazy`로 두거나 ProblemsLayout 안에서 필터를 lazy로 불러올 수 있다 — 실패 시나리오: `/submissions/123`만 여는 사용자도 문제 목록 필터 코드와 fixture 타입을 포함한 진입 번들을 내려받는다.

web/src/features/problems/problemsQuery.ts:35 — minor — queryKey에 배열을 그대로 넣어 체크 순서가 다르면(`['EASY','HARD']` vs `['HARD','EASY']`) 같은 필터 조합인데 캐시가 따로 생기고, `keepKnown`은 중복 값을 제거하지 않아 `?difficulty=EASY&difficulty=EASY`도 서버로 그대로 나간다. `toQuery`에서 정렬·중복 제거하면 캐시 적중률이 오르고 요청이 정규화된다 — 실패 시나리오: 사용자가 HARD→EASY 순서로 체크한 뒤 둘을 해제하고 EASY→HARD 순서로 다시 체크하면 캐시가 있는데도 재요청이 나간다.

web/src/features/problems/ProblemListPage.tsx:62 — minor — 검색어 입력란 하나를 URL과 맞추기 위해 `lastWritten` ref, 렌더 중 `seenLocationKey` state 조정, 두 개의 effect가 서로를 되돌리지 않도록 얽혀 있다. 이 로직을 `useKeywordDraft(params, setSearchParams)` 같은 훅으로 뽑으면 컴포넌트가 단순해지고 세 가지 동기화 규칙을 단위 테스트로 직접 검증할 수 있다 — 실패 시나리오: 다음 담당자가 effect 하나의 조건을 고치면서 나머지 둘과의 상호작용을 놓쳐 공백 보존이나 초기화 시 검색어 부활 같은 이미 고친 버그가 재발한다.

판정: approve 가능
