리뷰 분석을 마무리하고 결과를 정리하는 중이다.

api/src/main/java/com/codingmon/api/learning/RecommendationRepository.java:44 — minor — 공개 문제 전체×태그 행을 매 호출마다 메모리에 올리고, 태그마다 `rows` 전체를 다시 스캔(O(태그 수×행 수))한 뒤 도전 문제용으로 또 정렬한다. 문제·태그 수가 늘면 비용이 선형 이상으로 커지며, 태그별 후보 필터링은 SQL(`where c.slug in (:slugs)`)로 내릴 수 있다 — 실패 시나리오: 문제 수천 개·태그 수십 개 규모에서 일일 리포트 배치가 사용자마다 전체 카탈로그를 조회·스캔해 리포트 생성 시간이 사용자 수에 비례해 길어진다
api/src/main/java/com/codingmon/api/learning/RecommendationRepository.java:42 — minor — 2+1·나머지·도전 채우기 선택 규칙이 JdbcClient 조회와 한 메서드에 묶여 있어 DB 없이 단위 테스트할 수 없고, 이 PR에 테스트도 호출처도 없다(저장소 전체에서 `RecommendationRepository`를 참조하는 코드 없음). 조회 결과 `List<Candidate>`와 `concepts`를 받는 순수 선택 함수로 분리하면 규칙 검증이 쉬워진다 — 실패 시나리오: #85에서 처음 호출될 때 태그 중복·순위 규칙의 회귀가 통합 테스트 없이는 드러나지 않는다
api/src/main/java/com/codingmon/api/learning/RecommendationRepository.java:59 — minor — `stats.concepts()`가 빈 리스트(맞힌 문제 5개 미만으로 `find()`가 `List.of()`를 돌려준 경우)여도 거부하지 않고 근거 태그 없는 도전 문제 3개를 그대로 반환한다. `remainingProblemCount > 0`이면 빈 리스트를 돌려주거나 예외를 던지는 방어가 없다 — 실패 시나리오: 호출 측이 생성 조건 확인을 빠뜨리면 조건 미달 사용자에게 개념 근거가 전부 비어 있는 추천 3개가 저장·표시된다

판정: approve 가능
