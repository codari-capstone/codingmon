web/src/features/auth/GitHubCallbackPage.tsx:95 — minor — LoginPage·SignupPage·PasswordResetPage와 달리 useAuth의 isAuthenticated 가드가 없고, safeRedirect는 pathname이 정확히 '/login'인 값만 거르므로 '/login/github?result=...'가 로그인 후 목적지로 통과한다 — 실패 시나리오: 닉네임 화면에서 헤더 [로그인](AppHeader.tsx:106, from=현재 주소)을 눌러 이메일로 로그인하면 LoginPage가 target='/login/github?result=signup'으로 보내, 이미 로그인한 사용자에게 "GitHub 계정으로 처음 오셨어요" 닉네임 폼이 다시 뜨고 github_signup 쿠키가 살아 있는 30분 안이면 로그인된 채로 두 번째 계정 가입까지 진행된다
web/src/features/auth/GitHubCallbackPage.tsx:12 — minor — 문구 상수 하나를 쓰려고 lazy 라우트 모듈인 SignupPage 전체를 정적 import한다(EmailCodeStep·signupQuery 등이 함께 끌려온다) — 실패 시나리오: /login/github 콜백 청크가 이 화면이 그리지 않는 SignupPage 의존 그래프를 함께 불러오고, SignupPage 쪽 import가 늘 때마다 콜백 화면의 로딩 비용이 같이 는다

판정: approve 가능
