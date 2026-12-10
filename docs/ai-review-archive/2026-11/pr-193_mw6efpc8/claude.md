web/src/features/problems/ProblemFilters.tsx:154 — minor — '필터 초기화' Link는 같은 경로 `/problems`에서 쿼리만 지우는 제자리 이동인데 체크박스(76행)와 달리 `preventScrollReset`이 없어 ScrollRoot 주석의 규칙("제자리에서 쿼리를 바꾸는 곳은 preventScrollReset")과 어긋남 — 실패 시나리오: 개념 태그가 많아 사이드바가 긴 데스크톱 화면에서 사용자가 사이드바 아래쪽의 '필터 초기화'까지 내려가 누르면, 체크박스를 눌렀을 때와 달리 화면이 맨 위로 튀어 방금 보던 사이드바 위치를 잃는다.

판정: approve 가능
