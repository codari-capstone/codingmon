web/src/api/schema.d.ts:2173 — major — `gen:api`로 생성되는 파일을 손으로 고쳐 계약 원본과 어긋남: 원본 `contracts/openapi.yaml:3695`는 "관리자는 구독과 상관없이 늘 `PRO`"이고 목(`handlers.ts:317-318`)도 그렇게 구현했는데, 이 파일은 "관리자도 자기 구독의 요금제를 그대로 준다"고 적었고 2159행의 "#321 API 전 서버는 plan을 보내지 않는다"도 `required: [plan, …]`인 원본과 다르며, 원본의 프로 횟수 집계 규칙(구독 시작 뒤만 셈)도 빠져 있음 — 실패 시나리오: 다음 사람이 `docs/collaboration.md:134`대로 `npm run gen:api`를 돌리면 이 설명이 모두 덮어써지고(원본에 이미 있는 `SubmissionAnalysis.maxHintLevel` 필수 필드까지 들어와 fixture 타입 오류 발생), 그 전까지는 `schema.d.ts`를 "계약"으로 읽는 화면 코드가 관리자 `plan`을 `FREE`일 수 있다고 보고 분기하는 반면 서버·목은 늘 `PRO`를 보내 어긋남

판정: 수정 필요
