검토를 마쳤고, 결과를 정리합니다.

api/src/main/java/com/codingmon/api/RequestSizeLimitFilter.java:26 — major — Content-Length만 검사하므로 `Transfer-Encoding: chunked`처럼 길이를 밝히지 않는 요청은 아무 제한 없이 DispatcherServlet까지 가서 Jackson이 본문을 전부 읽는다(주석에서 #14로 미뤘지만 openapi는 "본문을 읽지 않고 413, 모든 API 공통"으로 약속함; HttpServletRequestWrapper로 입력 스트림을 감싸 512KB를 넘기면 끊거나, 최소한 문서를 Content-Length 기준으로 고쳐야 함) — 실패 시나리오: 로그인한 사용자가 Content-Length 없이 chunked로 수십 MB JSON을 POST /api/submissions에 보내면 413 없이 서버가 본문을 메모리에 올리고, 이를 동시에 여러 개 보내면 힙이 바닥난다

api/src/main/java/com/codingmon/api/submission/SubmissionController.java:53 — minor — language를 검증 없는 String으로 받아 그대로 SQL 파라미터로 넘기며 NUL 검사는 sourceCode에만 있다; openapi대로 enum(PYTHON, CPP)으로 역직렬화하면 모르는 값·NUL이 자동 400이 되고 분기도 줄어든다 — 실패 시나리오: `"language":"PYTHON\u0000"`을 보내면 PostgreSQL이 text 파라미터의 NUL을 거부해 400 대신 500이 난다

api/src/main/java/com/codingmon/api/submission/SubmissionController.java:41 — minor — 사용자당 제출 빈도나 채점 중 제출 수 제한이 서버에 없고 중복 방지는 화면(SOLVE-09)에만 있다 — 실패 시나리오: 유효한 토큰으로 스크립트가 64KB 코드를 반복 POST하면 submissions 행과 QUEUED 채점 작업이 제한 없이 쌓인다

api/src/main/java/com/codingmon/api/RequestSizeLimitFilter.java:30 — minor — RFC 9457 본문 문자열을 SecurityConfig.problem()과 똑같이 한 번 더 작성한다; ApiErrors 같은 공용 자리로 빼는 게 낫다 — 실패 시나리오: 오류 본문 형식을 바꿀 때 한쪽만 고쳐 401/403과 413 응답 형식이 어긋난다

판정: 수정 필요
