web/src/features/solve/SampleRun.tsx:182 — major — 폴링이 데이터를 받은 뒤 401·403·404 같은 비일시적 오류로 멈추면(`pollingInterval`→`isDeadEnd`가 false 반환) `poll.data`는 RUNNING/QUEUED 그대로 남아 `busy`가 영구히 true가 되어 버튼이 '실행 중…'으로 잠기고 Headline도 '예제를 실행하고 있어요…'에 머문다. 결과 화면은 같은 상황에서 ErrorState+다시 시도를 띄우지만 여기는 복구 경로가 없다 — 실패 시나리오: 실행 중 토큰 갱신이 실패해 GET /api/sample-runs/{id}가 401을 돌려주면 폴링은 멈추는데 화면은 "실행하고 있어요… 50%"와 비활성 버튼을 새로고침 전까지 유지하고, 사용자는 다시 실행할 방법이 없다.

web/src/features/solve/sampleRunQuery.ts:77 — minor — 폴링 쿼리의 401을 `forgetSessionIfUnauthorized`로 넘기지 않는다. 접수 mutation(72행)과 SubmissionResultPage(effect)는 처리하는데 같은 성격의 폴링만 빠져, 세션 만료 시 로그인 화면으로 보내지 않는다 — 실패 시나리오: 실행 중 세션이 만료되면 alert에 "로그인이 필요합니다" 문구만 남고 RequireAuth 리다이렉트가 일어나지 않아 사용자가 주소를 직접 쳐야 한다.

web/src/features/solve/sampleRunQuery.ts:85 — minor — `error: start.error ?? poll.error`가 isDeadEnd와 무관하게 폴링 오류를 그대로 노출한다. 데이터가 있는 채로 5xx가 오면 폴링은 계속되는데(FAILING_INTERVAL) 화면은 role="alert"로 실패 문구를 띄워, resultQuery 주석의 "오류를 띄우는 때와 폴링을 멈추는 때가 같다" 규칙과 어긋난다 — 실패 시나리오: RUNNING 중 폴링 한 번이 503으로 끝나면 '예제를 실행하고 있어요… 50%' 아래에 "문제가 발생했습니다…" alert가 떴다가 다음 성공 폴링에 사라져, 사용자와 스크린 리더가 실행이 실패한 것으로 받아들인다.

web/src/features/solve/SampleRun.tsx:222 — minor — 두 번째 실행에서 `start.isPending` 동안 `id`가 아직 이전 값이라 `result`는 이전 실행의 완료 결과를 가리키고, Headline은 '실행 중…'을 쓰면서 `Cases`는 이전 판정 표('틀렸습니다'/'통과')를 그대로 그린다. 접수가 실패하면 새 alert와 옛 결과 표가 함께 남는다 — 실패 시나리오: 코드를 고쳐 다시 실행을 눌렀는데 접수 응답이 느리거나 400(SOURCE_TOO_LONG)으로 끝나면, 화면에는 고치기 전 코드의 예제별 판정이 새 코드의 결과처럼 남아 있다.

판정: 수정 필요
