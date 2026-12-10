마무리 중이다. 확인한 내용을 바탕으로 결과를 정리한다.

contracts/openapi.yaml:2591 — minor — `activeToday`는 `week`에서 `today`와 같은 날짜 항목의 `active`로 그대로 구할 수 있어 중복이다. 두 값을 따로 계산하면 서로 어긋날 수 있다 — 실패 시나리오: 서버가 `activeToday`와 `week` 오늘 칸을 각각 다른 쿼리·시각 기준으로 만들어 자정 직후 요청에서 `activeToday=true`인데 `week` 오늘 칸은 `false`가 돼 카드와 칩이 다른 상태를 보여 준다
contracts/openapi.yaml:2588 — minor — `currentStreak`의 조회 범위를 정하지 않았다. 잔디(`/api/users/me/activity`)는 365일로 한정하는데 "같은 기준"이 범위까지 포함하는지 불분명하다 — 실패 시나리오: 구현자 A는 365일에서 끊고 B는 전체 제출을 거슬러 세면, 400일 연속 제출한 사용자에게 서버 버전에 따라 365와 400이 번갈아 보인다
판정: approve 가능
