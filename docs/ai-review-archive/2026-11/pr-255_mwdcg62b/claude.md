리뷰 마무리 중입니다. 발견 항목을 정리합니다.

web/src/components/ui/button.tsx:39 — minor — sm·lg의 아이콘 크기 변형자 `[&_svg:not([class*="size-"])]`가 큰따옴표라 base의 작은따옴표 `[&_svg:not([class*='size-'])]:size-[18px]`와 다른 문자열이 되어 tailwind-merge가 충돌로 보지 않고 둘 다 남긴다. 어느 쪽이 이기는지는 size prop이 아니라 생성 CSS 순서가 정한다(43행 lg도 같음) — 실패 시나리오: ProblemTable 정렬 헤더(ghost sm)의 ArrowUpDown 아이콘이 16px가 아니라 18px로 그려지거나, 반대로 md 버튼까지 영향을 받는다. 따옴표를 base와 맞추면 된다.
web/src/components/ui/button.tsx:39 — minor — sm 좌우 패딩이 12px(px-3)에서 18px(px-[18px])로 늘었는데 ProblemTable.tsx:45의 `-ml-2.5`(10px) 보정은 그대로다 — 실패 시나리오: 문제 목록 헤더의 '번호·난이도' 정렬 버튼 글자가 셀 본문보다 8px 오른쪽으로 밀려 열이 어긋나 보인다.
web/src/components/ui/button.tsx:31 — minor — ghost·secondary에서 base에 있던 `aria-expanded:bg-muted` 열린 상태 꾸밈이 빠졌다. AppHeader.tsx:83의 사용자 메뉴 트리거(DropdownMenuTrigger asChild + ghost)가 이걸 쓰고 있었다 — 실패 시나리오: 사용자 메뉴를 연 뒤에도 트리거가 닫힌 상태와 똑같이 보여 어디서 메뉴가 열렸는지 시각 단서가 없다.
web/src/components/ui/button.tsx:101 — minor — asChild 경로는 `loading`을 완전히 무시한다(disabled 합성·aria-busy·스피너 없음). 주석으로만 금지하고 타입은 막지 않는다 — 실패 시나리오: `<Button asChild loading><Link …/></Button>`처럼 쓰면 대기 중에도 링크가 그대로 눌린다. asChild에서도 `disabled: disabled || loading`을 넘기거나 타입으로 배타 처리하는 게 낫다.
web/src/components/ui/input.tsx:30 — minor — withFieldAria는 children이 단일 element일 때만 aria를 잇는다. Fragment도 isValidElement를 통과하므로 cloneElement가 React.Fragment에 aria-describedby를 넣어 경고가 나고, 배열이면 조용히 연결이 빠진다 — 실패 시나리오: `<Field …><Input/><span>…</span></Field>`처럼 두 자식을 주면 오류 문구가 role=alert로 보이기만 하고 입력칸의 접근 가능한 설명에는 붙지 않는다.
web/src/components/ui/search-input.tsx:29 — minor — 키캡 `<kbd>`가 aria-hidden 없이 그려지는데 주석대로 단축키 동작은 없다 — 실패 시나리오: 스크린 리더가 검색칸 뒤에 "/"를 읽어 사용자가 슬래시 단축키를 기대하고 누르지만 아무 일도 일어나지 않는다.

판정: approve 가능
