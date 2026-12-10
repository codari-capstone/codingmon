web/src/features/admin/AdminReportDetailPage.tsx:179 — minor — 저장 성공 뒤 `invalidateQueries`는 재조회가 실패해도 resolve되므로(throwOnError 기본 false) 무조건 `setDraft({})`가 실행돼, 화면이 저장 전 캐시 값으로 되돌아가면서 "저장했어요."와 "쓰던 메모는 그대로 있어요" 경고가 동시에 뜬다 — 실패 시나리오: PUT 204 직후 GET 상세가 503(재시도 1회 포함)로 실패하면 서버에는 새 상태·메모가 저장됐는데 폼은 옛 상태·옛 메모를 보이고, 관리자가 방금 쓴 메모가 사라진 것으로 보여 저장이 안 됐다고 오해하거나 다시 저장한다.

web/src/features/admin/AdminReportsPage.tsx:72 — minor — 목록 1건 + 탭 건수 6건을 매 마운트마다 따로 요청하고, '전체' 탭 건수는 필터가 ALL일 때 목록 응답의 `totalElements`와 같은 값인데도 별도 요청한다. 저장할 때마다 `ADMIN_REPORTS_KEY` 무효화로 활성 쿼리가 모두 다시 나간다 — 실패 시나리오: 관리자가 목록을 열 때마다 같은 테이블에 COUNT 7회가 동시에 나가고, 상세에서 저장 뒤 목록으로 돌아올 때마다 반복된다. ALL 건수를 목록 응답에서 파생하고 처리 안 한 수를 접수+확인 중 합으로 쓰면 요청을 줄일 수 있다.

web/src/features/admin/AdminReportsPage.tsx:136 — minor — 빈 목록 문구가 필터와 무관하게 "이 상태의 신고가 없어요"라서 '전체' 탭에서도 같은 문구가 나온다 — 실패 시나리오: 신고가 하나도 없는 새 환경에서 '전체' 탭을 보면 "이 상태의 신고가 없어요"가 떠 어떤 상태를 말하는지 알 수 없다.

web/src/features/admin/AdminReportDetailPage.tsx:234 — minor — `draft.status`를 `ReportStatus`로 넓게 잡아 `status === 'PROBLEM_DELETED' ? undefined : status` 분기가 필요해졌지만, 이 분기는 `report.status !== 'PROBLEM_DELETED'`인 else 가지 안에 있고 `draft.status`는 `CHOOSABLE` 값만 들어오므로 도달 불가다. `draft.status`를 `Exclude<ReportStatus,'PROBLEM_DELETED'>`로 좁히면 분기와 162행의 삼항이 단순해진다 — 실패 시나리오: 동작 결함은 없고, 읽는 사람이 PROBLEM_DELETED가 라디오에 들어올 수 있다고 오해해 방어 코드를 더 쌓게 된다.

판정: approve 가능
