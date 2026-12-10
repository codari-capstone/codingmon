api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:67 — minor — `to`가 12월 31일로 바뀌었지만 웹(web/src/features/mypage/grass.ts buildWeeks, MyPage.tsx:136·200)은 아직 응답의 from~to를 그대로 그리며 "최근 1년/12개월"로 표기한다. API만 먼저 배포되면 1월 1일~12월 31일 격자가 뜨고, 오늘 이후 날짜가 '쉰 날' 칸으로 보인다 — 실패 시나리오: 2026-11-15에 API만 배포 → 마이페이지 잔디가 "최근 12개월" 캡션 아래 11/16~12/31 미래 칸을 빈 칸(쉰 날)으로 그린다
api/src/main/java/com/codingmon/api/learning/LearningStatsController.java:40 — minor — `ZoneId.of("Asia/Seoul")`을 컨트롤러에서 따로 만들어 UserActivityRepository.KST와 중복된다. 올해 판정(컨트롤러)과 잔디 날짜 경계(리포지토리)가 같은 시간대여야 하므로 상수를 한 곳에서 공유하는 것이 안전하다 — 실패 시나리오: 한쪽만 시간대를 바꾸면 12/31 밤 또는 1/1 새벽에 컨트롤러는 2027을 허용하지만 잔디는 2026 기준으로 자르거나 반대가 되어 400/빈 응답이 엇갈린다

판정: approve 가능
