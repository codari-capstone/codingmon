api/.env.example:15 — minor — GitHub 설정이 없을 때의 동작 설명이 여전히 "503을 준다"로 남아 있어 이 PR로 바뀐 동작(웹 `/login/github?result=error`로 302)과 어긋남 — 실패 시나리오: 운영자가 .env.example을 보고 설정 누락 시 503을 기대해 API 로그·모니터링에서 503을 찾지만 실제로는 302만 기록돼 원인 파악이 지연됨
infra/.env.example:27 — minor — 같은 이유로 "비워 두면 GitHub 로그인이 503" 주석이 stale — 실패 시나리오: 배포 담당자가 infra 설정 주석을 근거로 503 헬스체크/알림을 걸어 두면 설정 누락 상황이 감지되지 않음
판정: approve 가능
