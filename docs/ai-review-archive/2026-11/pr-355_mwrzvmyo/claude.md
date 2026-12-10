web/src/features/badges/BadgeCelebrator.tsx:93 — minor — 채점 불가 코드 되돌리기가 이번 세션의 submit mutation 기록에 있는 제출에만 걸린다(주석 32행의 "채점 중 새로고침하면 놓친다" 제약을 그대로 물려받음). 제출 시점에는 이미 forgetSubmittedCode로 저장본을 지웠으므로 되돌리기가 빠지면 저장소에 코드가 남지 않는다 — 실패 시나리오: 제출 → 채점 중에 결과 화면 새로고침 → JUDGE_ERROR 도착 → [다시 제출하기]를 누르지 않고 다른 화면으로 이동 → 풀이 화면은 시작 코드로 열리고, 채점 불가뿐인 문제는 제출 기록 목록에 나오지 않아(schema getMyProblemHistory 724행) 제출 URL을 모르면 코드를 찾을 수 없다

web/src/features/solve/savedCode.ts:91 — minor — restoreUnjudgedCode는 저장 슬롯이 비었는지만 보고 쓰는데, 같은 문제의 풀이 화면이 이미 열려 있으면 그 화면의 `opening` 메모(SolvePage.tsx:141)는 저장소를 다시 읽지 않아 첫 입력이 되돌린 코드를 덮는다 — 실패 시나리오: 코드 A 제출(저장본 삭제) → 채점 중 결과 화면 제목 링크로 풀이 화면 진입(시작 코드로 열림) → 백그라운드 폴링이 JUDGE_ERROR를 받아 A를 저장소에 복원 → 사용자가 글자 하나 입력 → storeSavedCode가 "시작 코드+한 글자"로 A를 덮어씀

web/src/features/solve/solvePath.ts:62 — minor — dropRetryState가 onSuccess 시점의 `window.history.state`(현재 항목)를 고치므로, POST가 진행되는 동안 사용자가 다른 화면으로 이동하면 풀이 화면 항목이 아니라 그 화면의 항목을 검사해 no-op이 되고, 풀이 화면 항목에는 제출한 코드가 그대로 남는다(주석의 "다시 제출한 뒤 뒤로 가기로 그 전 코드가 열리지 않게 한다" 의도와 어긋남) — 실패 시나리오: [다시 풀기]로 온 풀이 화면에서 [제출하기] → 응답 전에 상단 바의 다른 링크 클릭 → 202 도착 후 결과 화면으로 push → 뒤로 가기 두 번으로 풀이 화면 복귀 시 이미 제출한 코드가 다시 열림

판정: approve 가능
