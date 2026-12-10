Verifying the last few details, then writing the findings.

web/src/features/history/ProblemSubmissionsPage.tsx:142 — minor — 두 단계뿐인 Breadcrumb이고 마지막 항목이 바로 아래 h1과 같은 제목이다. breadcrumb.tsx:17의 부품 규칙("두 단계뿐이면 쓰지 않는다")과 SolvePage.tsx:32-34에 기록된 #266 리뷰 결정(같은 이유로 제외)과 어긋난다 — 실패 시나리오: 화면 낭독기 사용자가 "현재 위치: 제출 기록 › 구간 합 구하기(현재 페이지)"를 들은 직후 h1 "구간 합 구하기"를 또 듣는다
web/src/features/history/ProblemSubmissionsPage.tsx:88 — minor — `Intl.DateTimeFormat#format`은 Invalid Date에 RangeError를 던진다. 기존 `toLocaleString`은 "Invalid Date" 문자열을 돌려줘 칸 하나만 깨졌는데, 이제 렌더 중 예외가 나 라우트 전체가 RouteErrorBoundary로 바뀐다 — 실패 시나리오: 서버가 한 건이라도 파싱 불가한 `submittedAt`을 주면 제출 목록 전체 대신 오류 화면만 보인다
web/src/features/history/ProblemSubmissionsPage.tsx:197 — minor — 새 각주는 채점 불가만 시도 횟수에서 빠진다고 적지만, 계약(schema.d.ts:1586-1587)은 "맞힌 뒤 제출"도 세지 않는다. 머리글의 "시도 N회"에는 SubmissionHistoryPage 각주에 있는 "처음 맞힐 때까지" 기준 설명도 없다 — 실패 시나리오: 2번째에 맞힌 뒤 3번 더 제출한 사용자는 머리글 "시도 2회"와 표 5줄을 보고, 각주로는 차이를 설명받지 못해 수치가 틀렸다고 여긴다
web/src/features/history/ProblemSubmissionsPage.tsx:32 — minor — 제출 시각에서 연도를 빼고 전체 시각은 `title`에만 둔다. `title` 툴팁은 터치 기기와 키보드 사용자에게 노출되지 않는다 — 실패 시나리오: 같은 문제를 작년 11월 13일과 올해 11월 13일에 제출한 사용자가 모바일에서 두 줄을 구분할 방법이 없다
판정: approve 가능
