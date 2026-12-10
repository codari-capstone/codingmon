검토를 마쳤다. 변경된 문구를 서버 코드(AccountRules.java, EmailCodeService.java, SubmissionController.java, AdminProblemController.java)와 대조했고, 테스트 기대값과 구현 문구의 일치, LANGUAGE_LABEL 타입 호환, 남은 옛 문구를 확인했다.

web/src/mocks/handlers.ts:106 — minor — 목의 케이스 개수 초과 문구(`케이스는 10개까지예요`)가 서버 AdminProblemController.java:303의 `케이스는 10개까지 넣을 수 있어요`와 여전히 다르다. 같은 함수 안의 바이트 초과 문구만 서버에 맞췄다 — 실패 시나리오: 목으로 개발하며 11개 케이스를 저장해 보고 문구를 기준으로 화면을 다듬으면, 실제 서버에서는 다른 문장이 알림에 떠서 목과 실서버의 표시가 갈라진다.

판정: approve 가능
