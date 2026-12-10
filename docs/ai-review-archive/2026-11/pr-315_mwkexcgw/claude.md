확인을 마쳤습니다. 결과만 정리합니다.

web/src/features/admin/AdminReportDetailPage.tsx:64 — minor — 화면 전체가 빈 상태인 '신고를 찾을 수 없어요' EmptyState에 headingLevel={1}이 없어 페이지에 h1이 없다 (같은 폴더 AdminProblemFormPage는 1을 준다) — 실패 시나리오: 관리자가 /admin/reports/999를 열면 화면 낭독기의 제목 이동에 h2만 잡혀 다른 관리자 화면과 위계가 어긋난다
web/src/features/admin/AdminReportDetailPage.tsx:73 — minor — 받은 값이 없을 때의 전체 화면 ErrorState도 headingLevel 기본값(2)이라 h1이 없다 — 실패 시나리오: 첫 조회가 503으로 끝나면 페이지의 유일한 제목이 h2 '불러오지 못했어요' 계열 문구가 된다
web/src/features/admin/AdminReportsPage.tsx:71 — minor — 목록 1개 + 탭 건수 6개 + 처리 안 한 수 1개로 한 번 들어올 때 같은 엔드포인트에 최대 8요청을 보낸다. '전체'는 다섯 상태 건수의 합, 처리 안 한 수는 접수+확인 중의 합으로 구할 수 있어 2요청은 줄일 수 있다 — 실패 시나리오: 상세에서 저장할 때마다 admin-reports 키가 통째로 무효화되므로 목록으로 돌아올 때마다 8요청이 다시 나가고, 관리자 수만큼 곱해진다
web/src/features/admin/AdminReportsPage.tsx:114 — minor — 탭 이름이 글자와 건수를 구분 없이 붙여 '접수4'·'문제 삭제됨1'로 읽힌다. 헤더는 sr-only로 '처리 안 한 신고 7건'이라 말을 붙였는데 탭에는 없다 — 실패 시나리오: 화면 낭독기 사용자가 '확인 중3'을 듣고 3이 이름의 일부인지 건수인지 알 수 없다
판정: approve 가능
