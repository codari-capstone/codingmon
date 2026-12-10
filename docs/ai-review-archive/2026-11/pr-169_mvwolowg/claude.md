web/src/features/admin/SolutionsTab.tsx:118 — major — `verdictLabel`이 `verdict === null`인 케이스를 무조건 `JUDGE_ERROR`('채점 불가')로 적는다. 계약(schema.d.ts:1137, 1188)은 null 판정을 "검증 중이라 아직 안 돌림" 또는 "컴파일 에러로 실행 안 됨"으로 정의하며, 두 경우 모두 서버 문제가 아니다. labels.ts:73이 바로 그 혼동을 막으려고 `JUDGE_ERROR`를 따로 뗀 취지와 어긋난다 — 실패 시나리오: C++ 정답 코드에 컴파일 에러가 있어 서버가 `status: FAILED, verdict: COMPILE_ERROR`와 함께 각 케이스의 `validation.CPP`를 `{verdict: null}`로 준다. 상태 줄은 '검증 실패 · 컴파일 에러'인데 바로 아래 표는 모든 케이스를 '채점 불가'로 그려 관리자가 채점 서버 장애로 오해한다. 또 '저장하고 검증' 직후 onSuccess의 무효화로 test-cases가 재조회되면, 검증 중인 모든 케이스가 '채점 불가'로 떠 있다(목은 `caseValidation: null`을 줘 행을 걸러내므로 테스트가 잡지 못함).

web/src/features/admin/SolutionsTab.tsx:214 — minor — `onSuccess`가 재조회(`await invalidateQueries`)보다 먼저 `setEdited({})`를 호출해, 응답이 올 때까지 에디터가 캐시에 남은 **저장 전** 코드로 되돌아간다. TestCasesTab.tsx:131-137은 재조회가 끝난 뒤 `getQueryData`로 맞춘다 — 실패 시나리오: PYTHON을 `print(99)`로 고쳐 저장하면 PUT 응답 직후 에디터가 `old`로 바뀌고(버튼만 disabled, 에디터는 편집 가능) 그 사이 한 글자를 치면 `edited.PYTHON = 'old…'` 층이 다시 생겨, 재조회로 들어온 `print(99)`를 가리고 '고친 코드는 저장 전'으로 표시된다. 느린 네트워크에서는 이 깜빡임만으로도 저장이 안 된 것처럼 보인다.

web/src/features/admin/SolutionsTab.tsx:148 — minor — `cases` 조회 실패를 401 처리에만 쓰고 화면에 알리지 않는다. 결과 표만 조용히 사라지고 재시도 수단도 없다 — 실패 시나리오: `GET .../test-cases`가 500으로 끝나면 상태 줄은 '검증 통과'인데 케이스별 결과 표가 없어, 관리자는 결과가 아직 안 채워진 것으로 알고 기다린다.

web/src/features/admin/adminProblemQuery.ts:214 — minor — `refetchInterval`이 오류를 보지 않고 `query.state.data`만 본다. 재조회가 실패해도 이전 데이터(VALIDATING)가 남아 폴링이 1초 간격으로 계속된다. resultQuery.ts:64-72는 같은 문제를 겪고 `isDeadEnd`·`FAILING_INTERVAL_MS`로 막았다 — 실패 시나리오: 검증 중 문제가 삭제되어 404가 오거나 서버가 내려가 5xx가 이어지면, 탭에는 ErrorState가 뜬 채로 뒤에서 1초마다 요청이 무한히 나간다.

web/src/features/admin/adminProblemQuery.ts:247 — minor — 본문 없는 202를 돌려주는 호출인데 성공 판정을 `result.error !== undefined`로 한다. 같은 저장소의 본문 없는 호출(signupQuery.ts:15·47, passwordResetQuery.ts:9·30, githubQuery.ts:91, authQuery.ts:74)은 모두 `!result.response.ok`를 쓰고, `fail()`은 `error`가 객체가 아닌 경우를 따로 처리한다(빈 본문 오류를 전제) — 실패 시나리오: 프록시·게이트웨이가 본문 없이 5xx/4xx를 주면 `error`가 비어 `startValidation`이 정상 종료하고, 화면은 '검증을 시작했어요'라고 알리지만 서버는 검증을 시작하지 않아 폴링도 돌지 않는다.

web/src/features/admin/solutionsState.ts:61 — minor — `sameAsSaved`가 export만 되고 어디서도 쓰이지 않는다(SolutionsTab은 `changedLanguages(...).length`를 직접 본다). 죽은 코드다 — 실패 시나리오: 비교 규칙을 바꿀 때 두 함수 중 하나만 고쳐도 타입 검사·테스트가 통과해 어긋남이 드러나지 않는다.

판정: 수정 필요
