리뷰에 필요한 코드와 명세 확인을 마쳤고, 결과를 정리한다.

api/src/main/java/com/codingmon/api/report/ReportRepository.java:126 — minor — markProblemDeleted가 RECEIVED·IN_PROGRESS 행만 잠가서, 같은 문제의 RESOLVED·REJECTED 신고를 관리자가 같은 순간 RECEIVED·IN_PROGRESS로 되돌리면 뒤이은 `delete from problems`의 SET NULL이 CHECK(problem_id IS NOT NULL OR status IN …)에 걸려 문제 삭제 전체가 실패하고 AdminProblemController가 이를 409 PROBLEM_IN_USE("사용자 기록이 있는 문제")로 바꾼다. 문제의 모든 신고 행을 먼저 잠그거나(select … for update) 전 행을 UPDATE하면 관리자 저장이 기다렸다가 0행(400)으로 끝난다 — 실패 시나리오: 신고 A(RESOLVED, 문제 7)가 있을 때 관리자 X가 문제 7 삭제를 시작해 markProblemDeleted를 지난 뒤, 관리자 Y가 A를 RECEIVED로 저장(조건부 UPDATE 통과·커밋)하면 X의 delete from problems가 CHECK 위반으로 롤백되고 X는 사용자 기록이 없는데도 409 PROBLEM_IN_USE를 받는다.

api/src/main/java/com/codingmon/api/report/AdminReportController.java:71 — minor — update가 0행인 모든 경우를 하나의 문구 "삭제된 문제의 신고는 이 상태로 바꿀 수 없어요"로 돌려주는데, 문제가 남아 있는 신고에 PROBLEM_DELETED를 보낸 경우(openapi updateAdminReport "1·2의 신고에 PROBLEM_DELETED")에는 문제가 지워지지 않았으므로 detail 문구가 사실과 다르다 — 실패 시나리오: 문제 7이 살아 있는 RECEIVED 신고에 `{"status":"PROBLEM_DELETED"}`를 PUT하면 400 REPORT_PROBLEM_DELETED와 함께 "삭제된 문제의 신고…" 문구가 그대로 화면에 보여 관리자가 문제가 지워진 것으로 오해한다.

api/src/main/java/com/codingmon/api/report/ProblemReportController.java:49 — minor — DataIntegrityViolationException을 전부 404 PROBLEM_NOT_FOUND로 바꾸는데, 이 예외는 problem_id FK뿐 아니라 reporter_id FK(users) 위반에서도 나므로 탈퇴와 겹친 신고가 "문제를 찾을 수 없어요"로 보고된다 — 실패 시나리오: 사용자가 신고 POST를 보내는 순간 같은 계정의 탈퇴(MyAccountService.withdraw의 users.deleteById)가 사용자 행을 잠근 채 커밋되면 INSERT의 reporter_id FK 검사가 기다렸다가 실패하고, 문제는 멀쩡한데 404 PROBLEM_NOT_FOUND가 돌아간다.

판정: approve 가능
