web/src/components/ui/code-block.tsx:58 — minor — title·language가 둘 다 없으면 aria-label이 빠져 접근 이름이 '복사'뿐이라, 주석이 말한 '복사, 복사' 문제가 그 경우엔 그대로 남는다 — 실패 시나리오: 제목 없는 CodeBlock 둘을 한 화면에 두면 낭독기 버튼 목록에 '복사'·'복사'만 나와 어느 블록의 버튼인지 알 수 없다
web/src/components/ui/code-block.tsx:68 — minor — pre에 tabIndex=0을 항상 붙여 가로로 넘치지 않는 블록도 탭 정지가 된다 — 실패 시나리오: 짧은 코드 블록이 여럿인 해설 화면에서 키보드 사용자가 블록마다 Tab을 한 번씩 더 눌러야 다음 버튼에 닿는다
web/src/components/ui/accordion.tsx:19 — minor — 단일 모드 defaultOpen 타입이 `[] | [string]` 튜플이라 string[] 변수를 그대로 넘길 수 없다 — 실패 시나리오: 서버 데이터에서 고른 값을 `ids.slice(0, 1)`(string[])로 넘기면 타입 오류가 나 호출부마다 `as [string]` 캐스트가 생긴다
web/src/components/ui/accordion.tsx:30 — minor — Radix Header 기본 태그 h3가 고정되고 제목 단계를 바꿀 prop이 없다 — 실패 시나리오: h1 바로 아래 FAQ 절에 쓰면 h2를 건너뛴 h3가 생겨 제목 구조가 어긋난다
web/src/components/ui/hint-box.tsx:40 — minor — 제목이 h4로 고정돼 있다. 같은 폴더 SectionHeading은 `as`로 단계를 받는다 — 실패 시나리오: h2 '힌트' 절 바로 아래에 HintBox를 두면 h3 없이 h4가 나와 제목 단계를 건너뛴다
web/src/components/ui/hint-box.tsx:28 — minor — step·title이 둘 다 없어도 머리 줄 div(mb-2)를 그려 본문 위에 빈 여백이 남는다 — 실패 시나리오: `<HintBox tone="info">본문</HintBox>`처럼 본문만 쓰면 상자 위쪽에 8px 빈 줄이 생긴다
판정: approve 가능
