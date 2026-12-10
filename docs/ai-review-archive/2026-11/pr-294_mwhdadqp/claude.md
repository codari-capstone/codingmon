web/src/features/badges/BadgeCelebrator.tsx:165 — minor — [배지 보기]의 close()는 queue를 한 칸만 빼므로 남은 배지가 있으면 /me/badges로 이동한 직후 다음 축하 창이 그 화면을 바로 덮는다 — 실패 시나리오: 한 채점으로 FIRST_SOLVE·FIRST_TRY·MEDIUM_SOLVER 3개가 함께 열림 → 첫 창에서 [배지 보기] 클릭 → 배지 화면으로 가지만 두 번째 창이 즉시 뜨고, 사용자는 요청한 화면을 보기 위해 창을 두 번 더 닫아야 한다

web/src/features/badges/BadgeCelebrator.tsx:52 — minor — watching에 든 제출은 끝나거나 isDeadEnd가 될 때까지 상한 없이 POLL_INTERVAL_MS(1초)로 세션 내내 폴링되며, 결과 화면을 떠나도(어느 화면에 있든) 멈추지 않는다 — 실패 시나리오: 채점 큐가 밀려 PENDING이 오래 이어지는 동안 사용자가 문제 5개를 연달아 제출하고 문제 풀이 화면으로 돌아감 → 결과 화면은 언마운트돼 폴링을 멈추지만 축하 창이 /api/submissions/{id} 5건을 매초 계속 두드려 세션이 끝날 때까지 이어진다

web/src/features/badges/BadgeCelebrator.tsx:134 — minor — markCelebrated 실패를 .catch(() => {})로 전부 삼켜 401이어도 forgetSessionIfUnauthorized를 부르지 않는다(useSubmit·AI mutation 등 다른 mutation의 onError와 어긋남) — 실패 시나리오: 배지 GET 뒤 토큰 갱신이 실패한 상태에서 축하 창이 열림 → POST가 401로 끝나도 세션을 버리지 않아 로그인 화면으로 가지 않고, 사용자는 다음 요청이 실패할 때까지 로그인된 것처럼 보이는 화면에 머문다

web/src/features/auth/session.ts:75 — minor — SUBMIT_MUTATION_KEY를 글자 ['submit']로 다시 적어 두 벌이 됐다. 순환 import 회피가 이유지만 키를 작은 별도 모듈(예: features/solve/submitKey.ts)로 빼면 순환 없이 한 곳에서 쓸 수 있다 — 실패 시나리오: 나중에 submitQuery.ts의 키를 ['submission', 'submit'] 등으로 바꾸면 session.test.ts가 잡아 주기 전까지 adoptSession이 앞사람의 제출 mutation을 지우지 못해 B가 A의 제출을 404까지 묻는다

판정: approve 가능
