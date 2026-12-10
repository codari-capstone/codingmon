contracts/openapi.yaml:1857 — major — 기존 폴링 엔드포인트 `SubmissionResult`에 `sourceCode`를 필수로 추가했지만, 결과 조회 구현 `SubmissionRepository.findResult`(api/.../SubmissionRepository.java:65-80)와 MSW 목(web/src/mocks/handlers.ts:1017-1068)은 `sourceCode`를 주지 않는다. 생성된 타입(`sourceCode: string`)은 이 PR에서 같이 바뀌므로 화면이 그 값을 쓰는 순간 계약과 실제 응답이 어긋난다 — 실패 시나리오: HIST-02 상세 화면이 `result.sourceCode`를 코드 뷰어에 넣으면 백엔드·목 모두에서 `undefined`가 와 빈 화면 또는 런타임 오류가 나고, 타입 검사는 통과하므로 CI가 잡지 못한다.

contracts/openapi.yaml:1857 — minor — 채점 중 1초마다 폴링하는 `GET /api/submissions/{id}` 응답에 최대 64KB 코드가 매번 실린다(web/src/features/result/resultQuery.ts:105, POLL_INTERVAL_MS 1000). 코드는 채점 중 바뀌지 않으므로 완료 후에만 주거나 별도 조회로 빼는 편이 낫다 — 실패 시나리오: 64KB 코드를 낸 제출이 큐에서 30초 기다리면 폴링 30회가 약 2MB를 내려받는다. 동시 사용자 수만큼 곱해진다.

contracts/openapi.yaml:1859 — minor — `sourceCode`는 학생이 쓴 문자열인데 같은 성격의 `runtimeErrorMessage`·`compilerMessage`(1883·1886행)에 붙인 "글자 그대로 보여 준다(HTML로 렌더링하지 않는다)" 주의가 없다 — 실패 시나리오: 읽기 전용 뷰어를 구문 강조 라이브러리로 만들며 HTML로 넣으면 `<script>`가 든 코드가 본인 화면에서 실행된다.

contracts/openapi.yaml:482 — minor — HIST-02 `PROBLEM_HISTORY_NOT_FOUND` 사유가 "없는 문제, 제출한 적 없는 문제, 첫 제출이 아직 채점 중인 문제"인데, HIST-01(441행)은 "채점 불가"도 목록에서 빼고 실제 `user_problem_stats` 행도 COMPLETED에서만 생긴다(UserProblemStatsRepository.java:24-32). 두 설명이 어긋나고 구현·목이 다르게 만들 수 있다 — 실패 시나리오: 제출이 JUDGE_ERROR 하나뿐인 문제를 HIST-02로 열면 명세대로면 셋 중 어디에도 안 들어 백엔드는 404, 목은 200을 줄 수 있다.

contracts/openapi.yaml:440 — minor — "마지막으로 제출한 순"과 "마지막으로 제출한 버전의 제목·난이도"(442행)에서 '마지막 제출'이 채점 중·채점 불가 제출을 포함하는지 적지 않았다. 목록 포함 조건은 판정이 난 제출 기준이라 두 기준이 섞인다 — 실패 시나리오: 판정 난 제출 뒤 새 버전에 QUEUED 제출이 하나 있는 문제는 구현에 따라 정렬 위치와 제목이 달라지고, 목과 백엔드가 다른 줄을 보여 준다.

contracts/openapi.yaml:1798 — minor — `SubmissionSummary`에 `problemId`·제목이 없어 `problemId` 없이 부른 `GET /api/submissions`(634-636행, 필터는 선택) 응답은 어느 문제의 제출인지 알 수 없다. `problemId`를 필수로 하거나 요약에 문제 정보를 넣어야 한다 — 실패 시나리오: HIST-03 필터 화면이 문제 필터를 비우고 전체 목록을 받으면 각 줄을 문제에 연결할 수 없어 다시 제출마다 상세를 불러야 한다.

contracts/openapi.yaml:1811 — minor — `verdict` enum이 `SubmissionResult`(1872행)·`SampleRunResult`(1924행)에 이어 세 번째로 복사됐다. 공용 `Verdict` 스키마로 빼면 web의 `Verdict` 타입(web/src/api/types.ts:75)과도 한 곳에서 맞는다 — 실패 시나리오: 판정 값을 하나 추가할 때 한 곳을 빠뜨리면 목록에서는 보이지만 상세에서는 타입 오류가 나거나 그 반대가 된다.

판정: 수정 필요
