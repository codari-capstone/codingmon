web/src/features/admin/AdminProblemFormPage.tsx:51 — minor — 공개 버전 위에 초안이 있으면 배지가 '공개 v1 · 수정 중 · v2'처럼 세 토막이 되고, 읽기 전용 배지('v1 · 공개')와 버전·상태 순서도 반대라 어느 번호가 지금 버전인지 읽기 어렵다 — 실패 시나리오: publishedVersionNo=1, status=DRAFT, versionNo=2인 문제를 열면 제목 옆에 '공개 v1 · 수정 중 · v2'가 떠 관리자가 v1·v2 중 어느 쪽을 고치는지 한눈에 알 수 없다
web/src/features/admin/AdminProblemFormPage.tsx:246 — minor — 등록 직후 `/admin/problems/:id`로 replace되는 동안 `save.isSuccess`로 스켈레톤을 건너뛰는데 `loaded`가 아직 없어 h1이 '새 문제' → '문제 수정' → 실제 제목으로 세 번 바뀐다(주석의 '제목을 비운 초안' 경우는 API가 공백 제목을 거부해 실제로는 이 로딩 틈만 해당) — 실패 시나리오: 새 문제를 저장하면 상세 재조회가 끝나기 전까지 화면 제목이 잠깐 '문제 수정'으로 깜빡인 뒤 제목으로 바뀐다

판정: approve 가능
