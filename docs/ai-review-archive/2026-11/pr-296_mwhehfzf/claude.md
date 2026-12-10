검토를 마쳤습니다. 결과를 정리합니다.

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:72 — minor — HTTP 쿼리 파라미터 검사가 `@Transactional(readOnly, REPEATABLE_READ)` 저장소 메서드 안에 있어, 잘못된 `year`에도 프록시가 먼저 DB 커넥션을 빌려 트랜잭션을 연 뒤 400으로 롤백한다. 저장소가 spring-web(`ResponseStatusException`·`HttpStatus`)에 의존하게 되는 점도 같은 원인이다. `Page.check`처럼 컨트롤러에서 검사하거나 트랜잭션 경계 밖(비트랜잭션 공개 메서드)에서 검사한 뒤 내부 트랜잭션 메서드를 부르는 쪽이 단순하다. — 실패 시나리오: 클라이언트가 `GET /api/users/me/activity?year=1999`를 반복 호출하면 요청마다 커넥션 풀에서 커넥션을 얻어 트랜잭션을 시작하고 즉시 롤백한다. 풀이 포화된 상황에서는 검사만으로 끝날 수 있는 잘못된 요청도 정상 요청과 함께 커넥션 대기열을 차지한다.

판정: approve 가능
