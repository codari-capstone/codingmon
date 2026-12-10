web/src/features/report/ReportRecommendations.tsx:40 — minor — 카드 전체를 하나의 Link로 감싸 링크의 접근 가능한 이름이 순위·풀이 상태·제목·난이도·개념 배지·AI 추천 이유 문장 전체의 연결이 된다(제목에 id를 주고 aria-labelledby로 이름을 좁히거나 reason을 링크 밖으로 빼면 해결) — 실패 시나리오: COMPLETED 리포트에서 화면 낭독기로 Tab 이동하면 카드마다 "추천 1위 맞음 가장 긴 증가 부분 수열 보통 동적 계획법 · 취약 점수 0.8 전에 맞히지 못한 문제예요. 표를 채우는 순서를…"처럼 두 문장짜리 이유까지 링크 이름으로 읽혀 링크 목록 탐색이 사실상 불가능하다
web/src/features/report/ReportPage.test.tsx:415 — minor — 테스트 이름은 '난이도'를 보인다고 하지만 DIFFICULTY_LABEL·SOLVE_STATUS_LABEL 렌더링을 단언하지 않는다 — 실패 시나리오: 난이도 배지가 원문 enum('EASY')으로 바뀌거나 StatusText가 빠져도 이 스위트는 그대로 통과한다
판정: approve 가능
