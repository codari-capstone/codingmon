검증을 마쳤습니다. 결과를 정리합니다.

web/src/features/solve/SubmitButton.tsx:54 — minor — `mutate` 옵션의 `onSuccess`는 컴포넌트가 언마운트되면 호출되지 않는데, SolvePage는 `wide` 값에 따라 `{editor}`를 서로 다른 트리(grid div vs Tabs)에 넣어 레이아웃 전환 시 SubmitButton이 재마운트된다 — 실패 시나리오: 제출 요청이 떠 있는 동안 창 폭이 64rem 경계를 넘으면(창 크기 조절·기기 회전) 서버는 202로 접수하지만 이동이 일어나지 않고 버튼이 다시 활성화돼 사용자가 한 번 더 제출해 시도 횟수가 두 번 오른다

web/src/features/solve/SubmitButton.tsx:63 — minor — `submit.error`를 코드·언어가 바뀌어도 지우지 않아 이미 끝난 상태를 설명하는 문구가 남는다(EmailCodeStep·SignupPage는 입력이 바뀌면 `reset()`한다) — 실패 시나리오: C++로 제출해 `LANGUAGE_NOT_SUPPORTED` "…언어를 다시 골라 주세요"를 받은 뒤 Python으로 바꿔도 같은 오류 문구가 버튼 아래에 계속 떠 있어, 사용자는 Python도 안 되는 줄로 읽는다

web/src/features/solve/SubmitButton.tsx:65 — minor — 401(토큰 만료)은 `toUserMessage` 문구 "로그인하면 이어서 쓸 수 있습니다."만 인라인으로 보여 주고 로그인으로 가는 길(링크·리다이렉트·ME 쿼리 무효화)이 없다. RequireAuth는 캐시된 ME 데이터를 그대로 믿으므로 다시 검사하지 않는다 — 실패 시나리오: 오래 풀다가 세션이 만료된 상태에서 제출하면 문구만 뜨고 버튼은 다시 활성화되며, 사용자는 주소를 직접 쳐서 로그인 화면으로 가야 한다

web/src/mocks/handlers.ts:160 — minor — 주석은 "서버와 같은 순서로 검사한다"지만 SubmissionController는 SOURCE_EMPTY→SOURCE_TOO_LONG 뒤에 NUL·problemId null을 보고, 목은 NUL을 먼저 보며 problemId 누락은 code 없는 400이 아니라 404 PROBLEM_NOT_FOUND로 떨어진다 — 실패 시나리오: NUL이 섞이고 64KB를 넘는 코드에 서버는 `SOURCE_TOO_LONG`(code 있음)을 주는데 목은 code 없는 400을 줘, 목에서 통과한 오류 분기 테스트가 실제 서버와 어긋난다

web/src/features/solve/SolvePage.tsx:144 — minor — `codeByLanguage[language] ?? opening`이 StarterCodeButton·CodeEditor·SubmitButton 세 곳에 복제됐다. 한 변수로 뽑으면 "지금 코드"의 정의가 한 곳이 된다 — 실패 시나리오: 나중에 코드 출처 규칙(예: 저장본 우선순위)을 바꿀 때 세 곳 중 하나를 놓치면 에디터에 보이는 코드와 제출되는 코드가 달라진다

판정: approve 가능
