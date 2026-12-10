리뷰에 필요한 코드 확인을 마쳤다. 결과를 출력한다.

web/src/features/result/resultQuery.ts:50 — major — 데이터를 한 번 받은 뒤의 폴링 실패는 오류 종류를 가리지 않고 무한히 계속된다(401·404처럼 다시 물어도 같은 답인 경우도 1초마다 재요청) — 실패 시나리오: '채점 중 60%'를 보는 중 세션이 만료되면 매 초 401이 영원히 나가고, 화면은 오류·로그인 안내 없이 '채점 중 60%'에 멈춰 사용자는 끝나지 않는 채점으로 읽는다(submitQuery는 401에 ME를 null로 심어 로그인으로 보내지만 여기는 없다)
web/src/features/result/SubmissionResultPage.tsx:110 — minor — 데이터 없이 401을 받으면 ErrorState '로그인이 필요합니다'만 띄우고 세션을 버리지 않아 RequireAuth 리다이렉트가 일어나지 않는다 — 실패 시나리오: 세션이 끊긴 채 /submissions/5를 열면 재시도 버튼 없는 오류 화면에 갇혀 주소를 직접 쳐서 로그인해야 하고 돌아올 주소도 담기지 않는다
web/src/features/result/SubmissionResultPage.tsx:128 — minor — 문제 제목 링크는 `?language=`를 담지 않아 '다시 풀기'와 달리 제출한 언어로 돌아가지 않는다 — 실패 시나리오: C++로 제출한 사용자가 제목을 눌러 문제로 가면 저장해 둔 C++ 코드가 아니라 Python 자리가 열린다
web/src/features/result/nextActions.ts:10 — minor — `pendingIssue`는 어디서도 읽지 않는 필드라 화면에 이슈 번호가 나오지 않고 `to` 유무만으로 분기한다(죽은 데이터) — 실패 시나리오: 이슈 번호를 바꿔도 아무 변화가 없어 문서 역할만 하는 필드가 타입에 남는다
web/src/features/result/SubmissionResultPage.test.tsx:86 — minor — `findByText` timeout 6000ms가 vitest 기본 테스트 timeout 5000ms보다 커서 의미가 없다 — 실패 시나리오: 느린 CI에서 폴링 3회(3초)가 4~5초로 늘어지면 findByText가 아니라 테스트 자체가 5초 timeout으로 먼저 실패해 원인 메시지가 달라진다
web/e2e/result.spec.ts:39 — minor — '기다리는 중'은 첫 응답과 두 번째 폴링 사이 약 1초만 DOM에 있어 시간 경합에 기댄 단언이다(단위 테스트가 같은 이유로 중간 상태 단언을 뺐다) — 실패 시나리오: fullyParallel 워커 경합으로 preview 서버와 브라우저가 느려지면 Playwright가 그 1초 창을 지나쳐 COMPILING 이후를 보고 실패한다
web/e2e/result.spec.ts:66 — minor — 주석은 "쓰던 코드가 그대로 열린다(SOLVE-11)"라 하지만 아무것도 입력하지 않아 실제로는 시작 코드가 열리는지만 본다 — 실패 시나리오: 저장된 코드 복원이 깨져도 시작 코드에 `sys.stdin`이 있어 이 단언은 통과한다

판정: 수정 필요
