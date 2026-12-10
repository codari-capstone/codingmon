`AdminProblemRepository.delete`와 `ReportRepository.update`의 동시성 경로, 마이그레이션 인덱스를 확인했고 결과를 정리합니다.

api/src/main/java/com/codingmon/api/problem/AdminProblemRepository.java:524 — minor — markProblemDeleted는 RECEIVED·IN_PROGRESS만 바꾸는데, 그 뒤 `delete from problems`까지 사이에 관리자가 RESOLVED/REJECTED 신고를 RECEIVED로 되돌려 커밋하면(`update`는 문제 행을 잠그지 않음) SET NULL이 CHECK에 걸려 삭제 전체가 DataIntegrityViolationException으로 되돌려지고 컨트롤러가 "사용자 기록이 있는 문제" 409 PROBLEM_IN_USE로 잘못 안내한다 — 실패 시나리오: 문제 X의 RESOLVED 신고를 관리자 A가 RECEIVED로 저장하는 순간 관리자 B가 X를 삭제하면 B는 사용자 기록이 없는데도 PROBLEM_IN_USE를 받고, 다시 시도해야 지워진다

api/src/main/resources/db/migration/V5__problem_reports.sql:10 — minor — reporter_id에 인덱스가 없어 users 삭제 시 FK의 ON DELETE SET NULL이 problem_reports를 전체 스캔한다(신고는 지우지 않아 계속 쌓인다) — 실패 시나리오: 신고가 수십만 건 쌓인 뒤 회원 탈퇴마다 withdraw 트랜잭션이 사용자 행을 잠근 채 problem_reports 순차 스캔을 하며 느려진다

판정: approve 가능
