Diff와 head/base 코드를 대조해 확인을 마쳤습니다. 결과를 정리합니다.

web/src/features/ai/CodeReviewPanel.tsx:112 — minor — 패널 껍데기(section·live region `role="status"`·sr-only 조건·invite 카드/머리줄·deadEnd·skeleton 분기)가 AnalysisPanel과 거의 글자 단위로 중복된다. AiRequest·failureText는 뽑았지만 이 부분은 두 벌이다 — 실패 시나리오: live region 처리나 `done || invite || !loaded` 조건을 AnalysisPanel에서만 고치면 리뷰 패널은 옛 동작으로 남아 두 패널의 낭독·표시가 어긋난다.

판정: approve 가능
