진행 상황: diff의 모든 파일과 관련 코드(TanStack Query 설정, ErrorState, 목 핸들러, e2e·단위 테스트)를 대조했고, 추가 조회 없이 결과를 정리합니다.

web/src/features/result/resultQuery.ts:40 — major — refetchInterval이 `query.state.data?.status`만 보고 오류 상태(data 없음)에서는 POLL_INTERVAL_MS를 돌려주는데, TanStack Query는 오류 상태에서도 interval을 계속 돌리므로 `retry: false`와 주석("다시 묻지 않는다")의 의도와 달리 404·401·5xx에서 폴링이 멈추지 않는다 — 실패 시나리오: /submissions/9999(없는 번호·남의 제출)를 열면 "찾을 수 없습니다"가 떠 있는 동안 1초마다 GET /api/submissions/9999가 탭을 닫을 때까지 계속 나간다
web/src/features/result/SubmissionResultPage.test.tsx:232 — minor — '404에 다시 묻지 않는다'가 heading이 뜬 직후 `calls`를 세고 폴링 간격을 기다리지 않아(바로 위 '판정이 나면 더 묻지 않는다'는 1200ms를 기다린다) 위 오류-상태 폴링 결함이 있어도 통과한다 — 실패 시나리오: 404에서 1초마다 재요청이 나가도 이 테스트는 calls===1로 녹색이다
web/src/features/result/SubmissionResultPage.tsx:91 — minor — `error`를 `data`보다 먼저 분기해 채점 중 폴링 한 번이 실패하면(일시적 네트워크 오류·세션 만료 401) 보유한 진행 상태를 버리고 화면 전체를 ErrorState로 바꾸며, 데이터가 남아 있어 백그라운드 폴링은 계속된다 — 실패 시나리오: RUNNING 40%에서 세션이 만료되면 "로그인이 필요합니다"(재시도 버튼 없음)가 뜨고 로그인으로 보내지도 않으면서 1초마다 401 요청만 반복된다
web/src/features/result/SubmissionResultPage.tsx:22 — minor — COMPLETED가 되면 `role="status"` 영역을 언마운트하고 판정은 일반 `<p>`에 그려서, 폴링 중 가장 중요한 변화인 판정 자체는 스크린 리더에 알려지지 않는다(테스트 주석 "폴링으로 문구가 바뀔 때 읽어야 한다"가 마지막 전환에는 성립하지 않는다) — 실패 시나리오: 스크린 리더 사용자는 "채점 중 60%"까지 들은 뒤 조용해지고 "맞았습니다!!"를 스스로 탐색해야 알게 된다
web/src/features/result/resultQuery.ts:27 — minor — `staleTime: 0`의 근거 주석("기본 30초면 폴링이 캐시만 읽는다")이 사실과 다르다. refetchInterval은 staleTime과 무관하게 fetch를 실행하므로 이 설정은 폴링에 영향이 없고, 끝난 결과 화면을 다시 마운트할 때마다 불변인 결과를 한 번 더 받아오게만 한다 — 실패 시나리오: 판정이 난 결과 페이지에서 다른 화면으로 갔다 되돌아올 때마다 바뀌지 않는 결과를 재요청한다
web/src/features/result/resultQuery.ts:55 — minor — `parseSubmissionId`가 solveQuery.ts의 `parseProblemId`(35~40행)와 본문이 글자 단위로 같다. 공용 양의 안전 정수 파서 하나로 두면 두 벌이 갈라질 여지가 없다 — 실패 시나리오: 한쪽에서 상한·0 처리 규칙을 고치면 다른 쪽 주소 검사만 옛 규칙으로 남는다
web/e2e/result.spec.ts:6 — minor — `login` 헬퍼가 solve.spec.ts의 것과 완전히 같은 복사본이다(auth.spec.ts에는 또 다른 변형이 있다). e2e 공용 헬퍼로 빼야 세 벌이 따로 깨지지 않는다 — 실패 시나리오: 로그인 폼의 라벨이나 도착지가 바뀌면 세 spec의 헬퍼를 각각 고쳐야 하고 하나를 놓치면 그 spec만 실패한다

판정: 수정 필요
