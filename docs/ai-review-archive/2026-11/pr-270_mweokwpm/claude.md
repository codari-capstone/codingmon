web/src/features/history/SubmissionHistoryPage.tsx:46 — minor — '맞음/못 맞힘'을 Verdict(ACCEPTED/WRONG_ANSWER)로 그리는 분기가 ProblemSubmissionsPage.tsx:138~142와 글자·판정 키까지 똑같이 두 벌 있다. 작은 공용 조각(예: SolvedMark)으로 빼면 한 곳만 고치면 된다 — 실패 시나리오: 디자인이 '못 맞힘'의 문구나 판정 색(WRONG_ANSWER→다른 tone)을 바꿀 때 목록 화면만 고치고 문제별 화면은 옛 문구·색으로 남아 두 화면이 어긋난다

판정: approve 가능
