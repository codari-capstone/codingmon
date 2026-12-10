정리 중입니다. 확인한 코드만으로 발견 항목을 작성하겠습니다.

web/src/features/solve/SolvePage.tsx:110 — minor — 이동 state의 제출 코드가 history 항목에 남아, 뒤로 가기로 돌아오면 저장본이 지워진 뒤라 방금 낸 코드보다 오래된 제출 코드가 열린다 — 실패 시나리오: 결과 화면에서 [다시 풀기]로 와(state=코드 A) 코드를 A'로 고쳐 제출하면 forgetSubmittedCode가 A' 저장본을 지우고, 결과 화면에서 브라우저 뒤로 가기를 누르면 같은 history 항목의 state(A)로 Workspace가 다시 마운트되어 readSavedCode가 null이므로 에디터에 방금 제출한 A'가 아니라 A가 열린다
web/src/features/result/SubmissionResultPage.tsx:317 — minor — 제목 링크는 같은 solvePath로 가지만 retry state를 싣지 않아, 제출 뒤 저장본이 지워지는 이번 변경으로 바로 옆 [다시 풀기]와 다른 내용(시작 코드)을 연다. solvePath 주석의 "제목 링크와 [다시 풀기]가 같은 곳으로 가야 한다"와 어긋난다 — 실패 시나리오: 오답 결과 화면에서 사용자가 [다시 풀기] 대신 문제 제목을 눌러 풀이 화면으로 가면 저장본은 이미 지워졌고 state도 없어 에디터가 시작 코드로 열려, 방금 제출한 코드가 사라진 것처럼 보인다

판정: approve 가능
