확인을 마쳤고 결과를 정리합니다.

contracts/openapi.yaml:1847 — minor — 이미 쓰이는 `GET /api/submissions/{id}` 응답에 `sourceCode`를 필수로 추가했지만 서버 레코드(`api/.../SubmissionRepository.java:28` `SubmissionResult`)와 MSW 목(`web/src/mocks/handlers.ts:1017`)은 모두 이 키를 내보내지 않아 명세와 실제 응답이 어긋난 상태로 남는다 — 실패 시나리오: HIST-02 상세 화면이 `result.sourceCode`를 `string | null`로 믿고 읽으면 실서버·목 모두 키가 없어 `undefined`가 되어 코드 영역이 비거나 null 분기(채점 중)와 구분되지 않음
contracts/openapi.yaml:440 — minor — 목록 정렬 기준 "마지막으로 제출한 순"과 제목·난이도의 "마지막으로 제출한 버전"이 채점 중·채점 불가 제출을 포함하는지 적지 않았는데, 바로 아래 포함 규칙은 그 제출들을 제외한다고 해 해석이 갈린다 — 실패 시나리오: 어떤 문제의 마지막 제출이 `JUDGE_ERROR`(또는 `RUNNING`)이고 그 사이 새 버전이 공개된 경우, 서버는 마지막 `COMPLETED` 기준으로 옛 제목·순서를 주고 화면·목은 마지막 `SUBMIT` 기준으로 새 제목·순서를 기대해 문제별 목록의 순서와 제목이 서로 다르게 나옴
판정: approve 가능
