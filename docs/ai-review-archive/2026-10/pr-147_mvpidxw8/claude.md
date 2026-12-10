api/src/main/java/com/codingmon/api/problem/AdminProblemRepository.java:363 — minor — 출처 공백 판정이 두 곳에서 다르다. `unmetConditions`는 SQL `trim`(공백 문자 ' '만 제거)으로, 공개 버전 그 자리 수정 경로의 `textConditions`(351행)는 Java `isBlank`(탭·줄바꿈 포함)로 검사해 같은 값이 공개 때는 통과하고 수정 때는 거절된다 — 실패 시나리오: 관리자가 출처에 탭이나 줄바꿈만 들어간 값을 저장하면 상세의 `unmetConditions`에 SOURCE가 빠지고 `publish`가 204로 성공해 출처가 사실상 비어 있는 문제가 공개된다. 이후 본문을 바꾸지 않고 같은 폼으로 PUT하면 409 `PUBLISH_CONDITIONS_NOT_MET`(SOURCE)가 나서 "방금 공개한 문제를 저장할 수 없는" 상태가 된다. 한쪽 규칙으로 통일(예: SQL도 `regexp_replace`/`btrim(..., E' \t\r\n')` 또는 Java 쪽도 공백 문자만 검사)해야 한다.

판정: approve 가능
