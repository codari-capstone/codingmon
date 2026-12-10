api/src/main/java/com/codingmon/api/Page.java:18 — minor — MAX_PAGE_SIZE를 Page.MAX_SIZE로 옮겼지만 web/src/mocks/handlers.ts:61·handlers.test.ts:113 주석은 여전히 ProblemController.MAX_PAGE_SIZE를 가리킨다 — 실패 시나리오: 프런트 개발자가 목(mock)의 상한 근거를 확인하려고 ProblemController.MAX_PAGE_SIZE를 찾으면 존재하지 않는 상수라 출처를 추적할 수 없다
판정: approve 가능
