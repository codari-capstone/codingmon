Done gathering evidence. Writing the findings now.

web/src/components/ui/data-table.tsx:68 — major — `onRowClick`이 `<tr onClick>`에만 걸려 있고 `tabIndex`·`onKeyDown`·`role`이 없어 키보드·보조기기 사용자는 행을 열 수 없다(문서는 "행 전체가 링크일 때"로 안내). 기존 표는 셀 안 `Link`로 이동했는데 이 표로 옮기면 접근 경로가 사라진다 — 실패 시나리오: 제출 목록을 `onRowClick`으로 옮긴 뒤 키보드만 쓰는 사용자가 Tab으로 행에 닿지 못해 결과 화면으로 갈 방법이 없다.
web/src/components/ui/data-table.tsx:68 — minor — 행 클릭 핸들러가 버블링을 막지 않아 칸 안의 버튼·링크(문서상 하나는 허용)를 누르면 그 동작과 행 클릭이 함께 실행된다 — 실패 시나리오: 칸 안 '삭제' 버튼을 누르면 확인 대화상자와 상세 화면 이동이 동시에 일어난다.
web/src/components/ui/data-table.tsx:79 — minor — `key`가 `keyof Row`로 제한되지 않고 값이 `ReactNode`로 캐스팅돼 오타는 빈 칸으로 조용히 넘어가고 객체·배열 값은 렌더에서 예외가 난다 — 실패 시나리오: `{ key: 'tags' }`처럼 `render` 없이 객체 배열 열을 두면 "Objects are not valid as a React child"로 화면이 깨진다.
web/src/components/ui/card.tsx:21 — major — 링크 카드가 `as="a"`+`href`뿐이라 react-router `Link`를 쓸 수 없어 내부 경로 이동이 전체 새로고침이 된다(앱은 `createBrowserRouter`, access token은 메모리 보관) — 실패 시나리오: 문제 카드(`href="/problems/1"`)를 누르면 문서가 다시 로드돼 React Query 캐시가 날아가고 refresh 왕복 뒤에야 화면이 그려진다.
web/src/components/ui/card.tsx:34 — minor — `interactive`가 `as="div"`와 조합되면 `cursor-pointer`·hover만 생기고 포커스 불가이며, `href`는 `as`와 무관하게 받아 `div`에 그대로 흘러간다 — 실패 시나리오: `<Card interactive onClick>`로 만든 카드는 마우스로만 열리고 Tab으로 닿지 않는다.
web/src/components/Verdict.tsx:8 — minor — '채점 중' 문자열을 `STATUS_LABEL.RUNNING`(constants/verdicts.ts:157)과 따로 적어, 같은 파일 주석이 경고한 "두 곳에 적으면 한쪽만 고쳐진다"를 그대로 밟는다 — 실패 시나리오: 상태 문구를 '채점하는 중'으로 바꾸면 결과 화면 헤드라인과 표의 판정 글자가 달라진다.
web/src/components/Verdict.tsx:35 — minor — JUDGING은 info 톤의 `Info`(원 안의 i) 아이콘을 `animate-spin`으로 돌려, 로딩 표시가 아니라 깨진 아이콘처럼 보인다(Button은 `Loader2`를 돌린다) — 실패 시나리오: 채점 중 행에서 'i' 글리프가 회전해 사용자가 상태를 오해한다.
web/src/components/ui/section-heading.tsx:47 — minor — `cn('text-foreground …', 'text-title-1'|'text-title-2')`에서 tailwind-merge(button.tsx:42 주석으로 cn이 tailwind-merge 기반임을 확인)는 테마에 없는 `text-title-*`를 색으로 분류해 `text-foreground`를 떨어뜨린다 — 실패 시나리오: `text-body-foreground`인 Card 안에 둔 제목이 `--foreground`가 아니라 본문색으로 그려지고, 테스트는 이 클래스를 검사하지 않아 잡히지 않는다.
판정: 수정 필요
