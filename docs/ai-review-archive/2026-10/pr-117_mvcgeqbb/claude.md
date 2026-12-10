api/src/main/java/com/codingmon/api/submission/SubmissionController.java:59 — minor — 64KB 검사가 Jackson이 sourceCode 전체를 String으로 역직렬화한 뒤에만 실행되고, application.properties에 요청 본문 크기 상한 설정이 없어 거절 전에 본문 전체를 메모리에 올린다 — 실패 시나리오: 로그인한 클라이언트가 수십 MB짜리 sourceCode를 담은 JSON을 병렬로 반복 전송하면 서버는 매 요청마다 전체 문자열과 getBytes 복사본을 할당한 뒤에야 400을 돌려주어 힙이 소모된다

api/src/main/java/com/codingmon/api/submission/SubmissionController.java:51 — minor — 제출 빈도에 서버 측 제한이 없다. SOLVE-09의 "중복 클릭 방지"는 화면 책임이고 AuthRateLimiter 같은 장치가 이 경로에는 없어, 인증된 사용자는 횟수 제한 없이 QUEUED 행과 채점 작업을 만들 수 있다 — 실패 시나리오: 한 사용자가 같은 코드를 스크립트로 초당 수백 번 POST하면 모두 저장·접수되어 채점 처리기(#71) 대기열이 그 사용자 제출로 채워지고 attempt_count도 그만큼 부풀려진다

api/src/main/java/com/codingmon/api/submission/SubmissionController.java:66 — minor — 공개 버전 조회·언어 확인·submissions INSERT와 @Transactional이 컨트롤러에 직접 들어 있어, problem 패키지가 ProblemRepository로 SQL을 분리한 기존 구조와 다르다. 스키마상 같은 테이블을 쓰는 SAMPLE_RUN(예제 실행)과 VALIDATION 경로가 예정돼 있어 같은 조회·삽입 로직이 필요하다 — 실패 시나리오: 예제 실행 API를 추가할 때 "PUBLISHED 버전 찾기 + 언어 지원 확인 + INSERT" 쿼리를 복사하게 되고, 한쪽만 고치면(예: 64KB 검사나 언어 검사) 두 경로의 거절 규칙이 어긋난다

판정: approve 가능
