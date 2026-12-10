web/src/features/solve/savedCode.ts:311 — minor — 두 번째 removeKeys 조건에서 `readHeld(key)?.submissionId === null`을 이미 확인한 뒤 `isSending(key)`가 같은 키를 다시 읽어 파싱한다. 이 자리에서는 `sending.has(key)`와 동치라 중복이다 — 실패 시나리오: 기능 실패는 없음. 떠날 때 판정 대기 키마다 sessionStorage 읽기·JSON 파싱이 두 번씩 일어날 뿐이며, 단순화하면 `isSending`의 의미와 이 조건의 의미가 갈라질 여지도 줄어든다

판정: approve 가능
