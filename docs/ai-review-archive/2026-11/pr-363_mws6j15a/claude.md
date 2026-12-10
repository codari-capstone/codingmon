All checks are done. The server stores and echoes `sourceCode` unchanged, so the equality-based clearing holds. Final review:

web/src/features/solve/savedCode.ts:184 — minor — 'navigate' 타입 로드에서 held가 아닌 모든 초안을 지워, 세션 끊김으로 남겨 둔 초안이 GitHub 콜백 경로 외의 주소창·북마크 진입에서는 사라짐(명세의 "세션이 끊겨 로그인으로 간 경우는 유지"와 어긋남) — 실패 시나리오: /problems/1에서 세션이 만료돼 /login으로 밀려난 사용자가 그 화면에서 로그인하지 않고 주소창에 `/problems/1`(또는 `/`)을 쳐서 들어오면 초안이 지워지고, 로그인 뒤 시작 코드가 열린다
web/src/features/solve/savedCode.ts:49 — minor — held 사본은 만료·정리 경로가 없어 같은 코드가 COMPLETED 판정을 받을 때까지 탭 수명 내내 남고, readSavedCode 폴백으로 매 방문마다 되살아남 — 실패 시나리오: X를 제출해 채점 불가로 끝난(또는 채점 중 /problems에서 새로고침해 아무도 폴링하지 않는) 뒤, 나중에 문제를 열어 W를 쓰고 제출 없이 나가면 W는 지워지는데 다음 방문에는 시작 코드가 아니라 옛 X가 다시 열린다
web/src/features/result/SubmissionResultPage.tsx:290 — minor — 기록에서 연 옛 COMPLETED 제출에도 forgetJudgedCode가 돌아, 아직 채점 중인 재제출을 위해 잡아 둔 held 사본을 코드가 같다는 이유로 먼저 지울 수 있음 — 실패 시나리오: 옛 제출과 같은 코드 X를 다시 제출해 채점 중(held=X)인 사이 기록에서 그 옛 제출을 열면 held X가 삭제되고, 새 제출이 채점 불가로 끝나기 전에 새로고침하면 저장소에서 X를 되찾을 수 없다(결과 화면의 [다시 제출하기]로만 복구)
판정: approve 가능
