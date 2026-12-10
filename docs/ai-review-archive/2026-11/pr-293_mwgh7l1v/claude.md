web/src/features/streak/streakQuery.ts:50 — minor — `isPending && !error`에서 `!error`는 항상 참이다. TanStack Query v5는 data가 없는 채로 fetch를 시작하면 status를 'pending'으로 두며 error를 null로 되돌리고, 'error' 상태에서는 isPending이 false라 두 조건이 겹치지 않는다. `isAuthenticated && isPending`으로 줄일 수 있다 — 실패 시나리오: 동작 실패는 없음. 읽는 사람이 "받는 중인데 error가 남아 있는 상태"가 있다고 상정해 `failed`(data undefined && error !== null)와의 관계를 오해하기 쉬움.

판정: approve 가능
