web/src/components/ui/pagination.tsx:40 — minor — page > total일 때 '이전 페이지'가 `page - 1`로만 내려가 범위 밖 페이지에 머물 수 있다 (주석·테스트가 "돌아갈 길"로 남긴다고 명시한 경우인데 `Math.min(page - 1, total)`로 잘라야 한 번에 돌아간다) — 실패 시나리오: AdminProblemListPage에서 3페이지를 보던 중 다른 관리자가 문제를 지워 total이 1이 되면, '이전 페이지'를 눌러도 2페이지(빈 표)로 가고 다시 한 번 더 눌러야 1페이지에 도착한다

판정: approve 가능
