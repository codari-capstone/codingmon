web/src/components/ui/tooltip.tsx:6 — minor — 모듈 전역 `shown`이 닫힘·언마운트 때 비워지지 않고, 다른 말풍선을 Radix `onOpenChange`를 거치지 않고 `setOpen`을 직접 불러 닫는다(Provider 쪽 닫힘 처리가 돌지 않음) — 실패 시나리오: "?"를 눌러 연 상태로 리뷰 패널이 다시 그려져 그 Tooltip이 언마운트되면 `shown`이 사라진 컴포넌트의 setter를 다음 열기까지 계속 붙잡고, 이후 열기는 그 죽은 setter에 `false`를 보내는 무의미한 호출을 매번 거친다
web/src/features/ai/HintSteps.tsx:50 — minor — 폭 변경 remount 뒤 `useIsMutating`으로 비활성만 이어받고, 오류 표시(`reveal.isError`, 163행)와 `mutate()`의 onSuccess/onError 콜백(포커스 이동·잠금 안내 포커스)은 새 observer라 사라진다 — 실패 시나리오: 좁은 화면에서 [2단계 보기]를 누르고 응답을 기다리는 중 창을 넓혀 좌우 분할로 바뀐 뒤 서버가 500을 돌려주면, 버튼만 조용히 다시 활성화되고 `role=alert` 오류 문구는 뜨지 않는다(테스트는 성공 경로와 disabled만 확인)

판정: approve 가능
