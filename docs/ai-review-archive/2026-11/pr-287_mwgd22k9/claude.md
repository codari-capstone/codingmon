api/src/main/java/com/codingmon/api/badge/BadgeRepository.java:89 — minor — 12개 배지 조건(RETRY 6회, NO_HINT 2회 이상+힌트 0, MEDIUM_SOLVER 5개 등)과 lockOwner→recordJudged 동시성 경로에 테스트가 하나도 없음. diff에 테스트 파일이 없고 기존 JudgeWorkerIntegrationTest는 user_problem_stats만 확인하고 user_badges는 보지 않음 — 실패 시나리오: 이후 누군가 RETRY_MIN_ATTEMPTS나 attempts >= 2 조건을 잘못 고쳐도 CI가 통과해 잘못된 배지 지급이 운영에서야 드러남
판정: approve 가능
