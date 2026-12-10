diff와 관련 코드(savedCode.ts, SolvePage.tsx, submitQuery.ts, nextActions.ts) 확인을 마쳤고, 결과를 정리합니다.

web/src/features/solve/SolvePage.tsx:404 — minor — [다시 풀기] 제출 조회가 실패하면 그 언어의 판정 대기 코드를 무조건 건너뛰는데, 판정 대기 코드의 submissionId가 retry.submissionId와 같으면 그것이 바로 넘겨받은 제출의 코드라 열어도 된다(readHeld로 확인 가능) — 실패 시나리오: 채점 불가(JUDGE_ERROR) 제출 Y는 forgetJudgedCode가 지우지 않아 held(Y)가 남고 제출 기록에도 없다. 그 결과 화면의 [다시 제출하기]로 연 풀이 화면을 새로고침한 뒤 /api/submissions/Y 조회가 5xx·네트워크 오류로 실패하면, 변경 전에는 held(Y) 코드가 열렸지만 이제 시작 코드가 열려 사용자는 코드가 사라진 것으로 본다(retry state 없이 다시 들어와야 held가 열림).
web/src/features/solve/SolvePage.test.tsx:444 — minor — readSavedCode는 작성 중 코드가 없으면 판정 대기 코드를 돌려주므로 "작성 중 사본이 남았다"를 검증하려면 readDraftCode를 써야 한다 — 실패 시나리오: 접수 실패 시 releaseCode가 held를 되돌리지 못하는 회귀와 forgetProblemDrafts가 draft를 지우는 회귀가 함께 생겨도 held 코드로 이 테스트가 통과한다.
판정: approve 가능
