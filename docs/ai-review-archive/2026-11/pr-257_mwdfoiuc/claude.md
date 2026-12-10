남은 확인은 끝났습니다. 결과를 정리합니다.

web/src/features/admin/AdminProblemFormPage.tsx:311 — major — `[&_label:has(:disabled)]:opacity-100`이 `locked` 여부와 무관하게 항상 걸려, 편집 중 `MAX_TAGS`(3개) 도달로 꺼진 태그 Checkbox(BasicInfoTab.tsx:79)의 `has-disabled:opacity-50`까지 지워진다. CHOICE_BOX에는 다른 disabled 표시가 없어 꺼진 체크박스가 켜진 것과 똑같이 보인다 — 실패 시나리오: 새 문제 작성 중 태그 3개를 고르면 나머지 태그가 흐려지지 않고 정상처럼 보여, 관리자가 눌러도 반응이 없는 이유를 알 수 없다(이전 네이티브 input은 브라우저가 회색으로 그렸다)
web/src/components/ui/checkbox.tsx:177 — minor — `/** 켜고 끄는 선택 하나. … */` 문서 주석이 `Checkbox`가 아니라 `choiceAria` 위에 붙어 있어 에디터 호버 설명이 어긋난다 — 실패 시나리오: `choiceAria`에 커서를 올리면 "Switch·RadioGroup을 쓰라"는 Checkbox 설명이 뜨고, `Checkbox` 자체에는 설명이 없다
web/src/components/ui/tabs.tsx:14 — minor — `orientation` 처리와 세로 스타일을 지웠지만 타입은 여전히 `TabsPrimitive.Root`의 `orientation`을 받는다. `vertical`을 넘기면 Radix는 위/아래 방향키로 움직이는데 화면은 가로 목록으로 그려진다 — 실패 시나리오: 나중에 `<Tabs orientation="vertical">`을 쓰면 키보드 동작과 시각 배치가 어긋나며 타입 오류도 없다
web/src/components/ui/pagination.tsx:23 — minor — prop 이름 `total`이 "전체 항목 수"로 읽히기 쉽다(호출부는 모두 페이지 수를 넘긴다). 이전 `pageCount`가 더 분명했다 — 실패 시나리오: 새 목록 화면에서 `total={data.totalElements}`를 넘기면 타입 오류 없이 수백 개 페이지 버튼이 그려진다
docs/frontend-stack.md:113 — minor — 디자인 원본을 `.git/info/exclude`(로컬 전용)로만 빼라고 안내하고 `.gitignore`에는 항목이 없다 — 실패 시나리오: 새 기여자가 `docs/design-handoff/`를 받아 두고 `git add .`를 하면 저장소에 올리지 않기로 한 README·tokens.json이 커밋된다
판정: 수정 필요
