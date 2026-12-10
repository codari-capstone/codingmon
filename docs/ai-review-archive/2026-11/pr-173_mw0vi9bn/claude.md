contracts/openapi.yaml:484 — minor — 채점 불가(`JUDGE_ERROR`)만 있는 문제는 `getMyProblemHistory`가 404인데 `listMySubmissions`(636행)는 같은 제출을 `COMPLETED`·`JUDGE_ERROR` 기준으로 돌려주고 441행 정렬 기준에도 `JUDGE_ERROR`를 넣어, 포함 기준과 정렬·목록 기준이 엇갈린다. `attemptCount` 최소를 0으로 두고 포함하거나, 문제 정보를 `SubmissionSummaryPage`에 실어 단건 엔드포인트와 404 규칙 자체를 없애면 단순해진다 — 실패 시나리오: 학생이 문제 7에 제출 하나를 냈고 채점 불가로 끝남. 결과 화면 링크로 `/history/7`에 들어오면 `GET /api/submissions?problemId=7`은 그 제출 1건을 주지만 화면은 483행 규칙대로 '기록 없음'을 보여 줘, 재제출 안내(RES-06)를 받은 제출을 기록에서 다시 볼 수 없다.

contracts/openapi.yaml:1848 — minor — 이미 구현·배포된 `GET /api/submissions/{id}` 응답에 `sourceCode`를 필수 필드로 추가했지만 백엔드 `SubmissionRepository.SubmissionResult` 레코드(api/src/main/java/com/codingmon/api/submission/SubmissionRepository.java:28)에는 이 필드가 없고, #77처럼 백엔드 후속 이슈 참조도 없다 — 실패 시나리오: 이 계약으로 생성된 `sourceCode: string | null` 타입을 믿고 HIST-02 상세 화면이 `data.sourceCode`를 그리면, 백엔드가 따라오기 전까지 실서버 응답에는 키가 없어 `undefined`가 들어오고 '채점 중이라 null'과 '서버가 안 보냄'을 구분하지 못한 채 빈 코드 영역이 뜬다.

docs/feature-spec.md:99 — minor — HIST-01·02를 문제별 구조로 바꾸면서 HIST-03의 '문제'로 좁히는 필터는 의미가 없어졌고, 판정·언어 필터에 해당하는 쿼리 파라미터도 `listMySubmissions`에 없다 — 실패 시나리오: HIST-03을 맡은 사람이 이 표를 보고 '문제' 필터를 구현하려 해도 문제별 목록에는 적용할 대상이 없고, 판정·언어 필터는 계약에 파라미터가 없어 계약을 다시 바꿔야 한다.

판정: approve 가능
