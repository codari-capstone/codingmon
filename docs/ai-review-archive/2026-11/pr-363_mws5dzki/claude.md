web/src/features/solve/SolvePage.tsx:107 — major — Workspace 언마운트를 모두 "화면을 떠남"으로 보고 저장본을 지우는데, Component는 `error`를 `data`보다 먼저 검사해(347행) 문제 상세 쿼리의 배경 재조회가 실패하면 데이터가 있어도 ErrorState로 갈아끼워 Workspace를 내린다. 이때 `accepted`는 false이고 ME 캐시도 살아 있어 forgetProblemDrafts가 실행된다. — 실패 시나리오: 코드를 30초 이상 쓰는 중 네트워크가 끊겼다 복구돼 /api/problems/1 재조회(refetchOnReconnect, retry 1)가 실패하면 에디터가 오류 화면으로 바뀌고 한 틱 뒤 그 문제의 모든 언어 저장본이 지워진다. [다시 시도]로 돌아와도 시작 코드만 열려 작성 중 코드가 사라진다(변경 전에는 localStorage에 남아 복구됐다).

web/src/features/solve/SolvePage.tsx:352 — minor — 저장본이 이미 있으면 Workspace가 받은 제출 코드를 쓰지 않는데도(140행) 제출 조회가 끝날 때까지 화면 전체를 로딩으로 막고 요청도 보낸다. `enabled`에 `readSavedCode(user?.id, problemId, retry.language) === null`을 더하면 요청과 로딩이 둘 다 없어진다. — 실패 시나리오: [다시 풀기]로 들어온 항목에 뒤로 가기로 다시 닿았을 때 `['submission', id]` 캐시가 gc된 상태면, 결국 저장본을 열 것인데도 /api/submissions/:id 응답을 기다린 뒤에야 에디터가 뜬다.

docs/feature-spec.md:66 — minor — "탭을 닫으면 작성 중 코드를 지움"은 조건부다. 브라우저는 닫은 탭 복원(Ctrl+Shift+T)과 탭 복제 때 sessionStorage를 함께 복원·복사하므로 코드가 이 경로로 돌아온다. 명세 문구를 "탭을 닫으면 브라우저가 지우며 복원하면 돌아올 수 있다" 수준으로 좁히거나, 정말 지워야 하면 pagehide에서 지우는 처리가 따로 필요하다. — 실패 시나리오: 공용 PC에서 탭을 닫고 떠난 뒤 다음 사람이 '닫은 탭 다시 열기'를 하면 저장소에 앞사람 코드가 그대로 남아 있다(키에 사용자 ID가 있어 에디터에는 열리지 않지만 저장소에서는 읽힌다).

web/src/features/result/SubmissionResultPage.test.tsx:207 — minor — `sessionStorage.clear()`가 테스트 본문 끝에 있어 앞의 단언이 실패하면 실행되지 않고 저장본이 다음 테스트로 샌다(219행도 같다). 이 describe의 afterEach로 옮겨야 한다. — 실패 시나리오: 210행 테스트의 waitFor가 한 번 실패하면 `solve:1:1:PYTHON`과 `solve:1:1:CPP`가 남아 뒤따르는 테스트의 readSavedCode 결과가 오염돼 원인과 무관한 실패가 겹쳐 보인다.

판정: 수정 필요
