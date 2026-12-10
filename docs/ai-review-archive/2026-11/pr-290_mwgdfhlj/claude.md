확인을 마쳤다. 결과를 정리한다.

web/src/features/admin/SolutionsTab.tsx:336 — minor — 언어 칸의 `bg-muted` 배경 래퍼를 없앴는데 컴파일 메시지 `<pre>`는 `bg-card`를 그대로 두어, `bg-card`인 탭 패널(AdminProblemFormPage PANEL) 위에서 상자 경계가 보이지 않는다 — 실패 시나리오: C++ 정답 코드가 컴파일 오류로 끝나 compilerMessage가 오면, 메시지가 테두리·배경 구분 없는 맨 글자로 편집기 위에 떠 어디까지가 컴파일러 출력인지 구분되지 않는다
web/src/features/admin/VersionsTab.tsx:73 — minor — 버전별 상태 색을 얻기 위해 문제 목록용 `problemStateTone(status, null)`에 더미 `null`을 넘긴다. `VERSION_STATUS_LABEL`처럼 `Record<ProblemVersionStatus, BadgeTone>` 맵을 두면 두 함수의 분기 결합이 없어진다 — 실패 시나리오: 목록 배지 규칙(예: 공개 버전이 없는 DRAFT 색)을 바꾸면 의도치 않게 버전 탭 배지 색까지 함께 바뀐다
판정: approve 가능
