web/src/features/result/SubmissionResultPage.tsx:162 — minor — `section`에 `gap-2`를 추가했지만 안의 `Raw`가 자체 `mt-2`를 갖고 있어 제목과 코드 사이 간격이 16px로 겹친다(판정 카드의 `gap-3`·다른 Raw 사용처와 간격이 다르다) — 실패 시나리오: 제출 결과 화면에서 '제출한 코드' 제목과 코드 상자 사이가 같은 화면의 다른 카드보다 넓게 벌어져 카드 안 여백 규칙(`p-6`, 내용 묶음)과 어긋나 보인다
판정: approve 가능
