api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:32 — minor — `v.status = 'PUBLISHED'` 판정이 "published_at이 가장 늦은 버전 = 현재 PUBLISHED 버전"이라는 가정에 기댄다. 스키마는 이를 강제하지 않고, publish()는 `now()`(트랜잭션 시작 시각)를 쓰므로 LearningReportRepository처럼 `order by (status = 'PUBLISHED') desc, published_at desc`로 두는 편이 안전하다 — 실패 시나리오: 관리자 publish 트랜잭션 A가 BEGIN 후 잠금 획득 전에 지연되는 사이 다른 트랜잭션이 v1을 공개(published_at=T2)하고 새 초안 v2가 만들어진 뒤 A가 v2를 공개(published_at=T1<T2)하면, RETIRED v1이 lateral에서 뽑혀 그 문제를 맞힌 사용자의 solvedByDifficulty에서 빠지고 problemCountByDifficulty에는 들어가 분모만 커진다.

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:73 — minor — 집계 기준 변경(내린 문제 제외)과 새 필드 problemCountByDifficulty에 대한 API 테스트가 없다(learning 패키지 테스트 자체가 없음). 웹 테스트는 고정값 fixture만 검증한다 — 실패 시나리오: 이후 리팩터링에서 status 필터가 빠지거나 lateral 정렬이 바뀌어 맞힌 수가 공개 문제 수를 넘어도 CI가 잡지 못하고 #339가 재발한다.

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:81 — minor — 공개 문제 수를 `SolvedByDifficulty` 레코드에 담아 타입 이름이 의미와 어긋난다. `CountByDifficulty` 같은 중립 이름으로 바꾸거나 별도 레코드로 두는 편이 읽기 쉽다 — 실패 시나리오: 배지 코드처럼 `SolvedByDifficulty`를 받는 메서드에 문제 수 객체를 잘못 넘겨도 컴파일이 통과해 "모든 난이도 10개 이상"류 조건이 공개 문제 수로 평가된다.

web/src/features/mypage/MyPage.tsx:121 — minor — 새 필수 필드 `problemCountByDifficulty`를 방어 없이 인덱싱한다. 같은 파일 AccountInfo는 서버가 필드를 빼먹은 회귀(#185)를 겪어 undefined를 방어하는데, 여기는 그렇지 않다 — 실패 시나리오: 웹 이미지가 API보다 먼저 배포되거나 구버전 API를 가리키는 환경에서 `/api/users/me/activity` 응답에 필드가 없으면 `undefined['EASY']`로 마이페이지 전체가 렌더링 중 예외로 깨진다.

contracts/openapi.yaml:2720 — minor — `solvedByDifficulty`와 `problemCountByDifficulty`가 동일한 인라인 객체 스키마(EASY/MEDIUM/HARD)를 중복 정의한다. 공용 스키마로 빼고 `$ref`로 참조하면 Java 주석이 말하는 "Difficulty" 스키마와도 맞는다 — 실패 시나리오: 한쪽에만 속성을 추가하거나 타입을 바꾸면 생성된 schema.d.ts에서 두 객체 타입이 갈라져 공통 Progress 렌더링 코드가 타입 오류를 낸다.

판정: approve 가능
