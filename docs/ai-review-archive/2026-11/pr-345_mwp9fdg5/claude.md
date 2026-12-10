web/src/components/ui/checkbox.tsx:42 — minor — `break-keep`를 공용 ChoiceText에 전역으로 걸어 모든 Checkbox·Radio 라벨이 공백 없는 한글 문자열에서 줄바꿈을 잃는데, 저장소의 다른 `break-keep` 사용처와 달리 `[overflow-wrap:anywhere]`를 함께 두지 않았다 — 실패 시나리오: 관리자가 공백 없는 긴 한글 태그 이름(name은 100자까지 허용, AdminConceptTagController)을 만들면 ProblemFilters의 280px 사이드바(텍스트 폭 약 150~200px) 체크박스 라벨이 기존처럼 글자 단위로 줄바꿈되지 않고 카드 밖으로 넘친다.

판정: approve 가능
