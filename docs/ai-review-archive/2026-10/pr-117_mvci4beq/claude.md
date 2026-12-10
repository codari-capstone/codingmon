분석을 마무리하고 결과를 정리합니다.

api/src/main/java/com/codingmon/api/RequestSizeLimitFilter.java:26 — major — Content-Length만 검사하므로 `Transfer-Encoding: chunked` 등 길이 없는 요청(`getContentLengthLong() == -1`)은 제한 없이 통과하고, 컨트롤러의 64KB 검사는 Jackson이 본문 전체를 String으로 만든 뒤에야 실행된다. 주석은 #14로 미뤘지만 contracts/openapi.yaml:546은 "512KB를 넘으면 본문을 읽지 않고 413"이라고 무조건적으로 약속한다. 본문이 있는 메서드에서 Content-Length가 없으면 411로 거절하거나 InputStream을 세는 래퍼로 감싸면 한 줄로 막힌다 — 실패 시나리오: 로그인한 공격자가 `POST /api/submissions`를 chunked로 보내며 sourceCode에 수십 MB 문자열을 넣으면 필터를 지나 Jackson이 요청당 수십 MB 힙을 잡고, 동시 요청 몇 개로 JVM이 OOM에 빠진다

api/src/main/java/com/codingmon/api/RequestSizeLimitFilter.java:18 — minor — `@Order`가 없어 `Ordered.LOWEST_PRECEDENCE`로 등록되므로 Spring Security 필터(-100)보다 뒤에서 실행된다. 크기 거절이 목적이면 `@Order(Ordered.HIGHEST_PRECEDENCE)`로 앞에 두는 게 맞다 — 실패 시나리오: 유효한 토큰을 붙인 1MB 요청마다 JwtDecoder의 token_version DB 조회가 먼저 돌고 나서 413이 나가며, 토큰 없는 1MB 요청은 413이 아니라 401을 받는다

api/src/main/java/com/codingmon/api/RequestSizeLimitFilter.java:30 — minor — RFC 9457 본문을 쓰는 코드가 SecurityConfig.problem(...)과 문자열까지 동일하게 중복된다. ApiErrors 같은 곳에 `write(response, status)` 헬퍼로 모으면 된다 — 실패 시나리오: 나중에 problem 본문 형식(charset 지정, instance 추가 등)을 한쪽만 고치면 401/403과 413 응답 형식이 어긋난다

api/src/main/java/com/codingmon/api/submission/SubmissionController.java:42 — minor — AFTER_COMMIT 이벤트를 살리기 위해 컨트롤러에 `@Transactional`을 걸고 검증·저장·이벤트 발행을 모두 컨트롤러에 두었다. SubmissionRepository 주석대로 SAMPLE_RUN(#28)이 같은 조회·저장을 쓰면 빈 코드·64KB·NUL·지원 언어 검사와 이벤트 발행까지 다른 컨트롤러에 복제된다. `SubmissionService.submit(userId, problemId, language, source, kind)`로 빼면 트랜잭션 경계와 규칙이 한 곳에 남는다 — 실패 시나리오: #28이 이 블록을 복사한 뒤 제출 쪽만 규칙(예: 크기 제한)을 바꾸면 예제 실행은 제출이 거절하는 코드를 받아 저장한다

판정: 수정 필요
