web/src/features/solve/SolvePage.tsx:196 — minor — SlidingPill이 칸 추가·삭제(childList)를 못 따라가는 한계를 호출부의 key 재마운트로 우회해 부품 내부 사정이 SolvePage로 샘. 재마운트 시 라디오 입력이 새로 만들어져 키보드 포커스도 사라짐. SlidingPill의 MutationObserver에 childList를 더하고 `current`를 다시 잡으면 호출부 key 없이 해결됨 — 실패 시나리오: 사용자가 언어 라디오에 포커스를 둔 채 문제 쿼리가 무효화돼 지원 언어 목록이 바뀌면 fieldset 전체가 새로 그려져 포커스가 body로 빠지고 방향키 이동이 끊김. 또 다른 화면이 SlidingPill을 쓰며 칸을 동적으로 바꾸면 같은 우회를 매번 반복해야 함

판정: approve 가능
