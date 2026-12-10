web/src/features/auth/LoginPage.tsx:70 — minor — `lg:min-h-[calc(100dvh-var(--spacing-topbar))]`가 상단 바의 실제 높이를 빠뜨린다. AppHeader는 `min-h-topbar`(64px)에 `border-b`(1px)가 더해져 65px이므로 lg 이상에서 페이지 전체가 뷰포트보다 항상 1px 길다 — 실패 시나리오: 1024px 이상 화면에서 /login을 열면 내용이 짧아도 세로 스크롤바가 항상 생기고 1px 흔들린다

web/src/features/auth/LoginPage.tsx:92 — minor — 834×1000 원본 히어로 PNG를 `hidden lg:flex` 패널 안에 `<img>`로 늘 렌더한다. `<img>`는 display:none이어도 다운로드되므로 모바일·태블릿은 쓰지도 않는 가장 큰 마스코트 파일을 받는다. 같은 파일·크기를 이미 아는 `Mascot pose="hello"`(components/ui/mascot.tsx:14)를 쓰지 않고 경로를 중복 하드코딩했다 — 실패 시나리오: 폰에서 로그인 화면을 열면 보이지 않는 패널의 대용량 PNG 요청이 폼 렌더와 함께 나간다

web/src/app/AppShell.tsx:17 — minor — `bleed`를 `useMatches()` 전체에서 읽는다. 라우트 `handle`은 lazy 결과가 아니라 라우트 객체에 정적으로 붙어 있어(router.tsx:29) /login 청크 로드가 실패해도 매치에 남고, 루트 RouteErrorBoundary가 AppShell로 감싸는 폴백(RouteErrorBoundary.tsx:16 "좌우 여백이 없이 그려진다"를 막는 목적)이 max-width·px-6·py-6 없이 화면 끝에 붙는다. AppShell.test.tsx에 bleed 케이스도 없다 — 실패 시나리오: 배포로 LoginPage 청크가 404가 된 뒤 /login 진입 → ErrorState가 좌우 여백 0으로 뷰포트 가장자리에 붙어 그려진다

web/src/features/auth/LoginPage.tsx:136 — minor — `Field error=`로 바꾸면서 react-hook-form 칸별 검증 문구가 `FieldError`의 `role="alert"`를 갖게 됐다. 같은 PR의 EmailCodeStep.tsx:202-204는 "보내기 전 검사라 읽어 주지 않는다"며 role을 일부러 뗐는데 로그인 칸(136·146행)은 반대로 동작해 정책이 갈린다 — 실패 시나리오: 스크린 리더 사용자가 빈 폼으로 [로그인]을 누르면 "이메일을 입력해 주세요"·"비밀번호를 입력해 주세요" 두 alert가 동시에 끼어든다

web/src/features/auth/NewPasswordFields.tsx:37 — minor — 확인 칸 불일치 문구가 `Field error`를 거쳐 `role="alert"`가 되는데, 조건이 `passwordConfirm.length > 0 && password !== passwordConfirm`라 타이핑 중 실시간으로 켜진다 — 실패 시나리오: 확인 칸에 첫 글자를 넣는 순간 "비밀번호 확인이 일치하지 않아요"가 alert로 읽히며, 아직 입력 중인 사용자를 매번 끊는다

web/src/features/auth/EmailCodeStep.tsx:214 — minor — "인증번호를 보냈어요. 메일함을 확인해 주세요." 안내 조건(`codeOpen && !verified && !send.isError`)이 `verify.isError`를 보지 않는다. 102행에서 CODE_EXPIRED·CODE_ATTEMPTS_EXCEEDED면 번호 칸을 비우는데 그 위의 안내는 그대로 남는다 — 실패 시나리오: 번호가 만료돼 "다시 받아 주세요" 오류가 뜬 상태에서 바로 위에는 "보냈어요, 메일함을 확인해 주세요"가 함께 보여 사용자가 죽은 번호를 다시 찾아 넣는다

web/src/features/auth/EmailCodeStep.tsx:169 — minor — 이메일·인증번호 `Field`에 `error`를 넘기지 않고 오류를 바깥에 따로 그려, input.tsx:7이 정한 `aria-invalid`·`aria-describedby` 연결이 빠진다(NicknameField는 hint만 수동 연결). 새 Field 체계로 옮기면서 그 체계의 핵심 기능은 쓰지 않는다 — 실패 시나리오: 스크린 리더로 이메일 칸에 포커스하면 아래 "이미 가입된 이메일이에요"가 어느 칸의 오류인지 읽어 주지 않고 칸도 invalid로 표시되지 않는다

web/src/features/auth/authCard.ts:3 — minor — `my-6 sm:my-6`는 같은 값 중복이고, `rounded-[28px]`는 index.css:128의 `--radius-xl: 28px` 토큰(`rounded-xl`)이 이미 있어 임의값이 토큰을 우회한다. 같은 식으로 `gap-[22px]`·`text-[15px]`·`text-[44px]`가 여러 파일에 흩어진다 — 실패 시나리오: 디자인 토큰(`--radius-xl`)을 바꿔도 가입·재설정 카드만 옛 반지름으로 남는다

판정: approve 가능
