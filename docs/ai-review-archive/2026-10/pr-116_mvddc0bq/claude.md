web/src/api/types.ts:41 — minor — 같은 파일 주석이 "손으로 적은 배열은 enum이 늘 때 조용히 뒤처진다"고 설명하며 DIFFICULTIES를 Record에서 뽑도록 고쳤는데, SOLVE_STATUSES는 그대로 `readonly SolveStatus[]` 손 배열이라 부분집합도 타입을 통과해 동일한 위험이 남는다 (labels.ts의 `Record<SolveStatus, string>`은 라벨만 강제하고 이 배열과는 묶여 있지 않다) — 실패 시나리오: 계약에 네 번째 SolveStatus가 추가되면 SOLVE_STATUS_LABEL은 타입 오류로 잡히지만 SOLVE_STATUSES는 세 개로 남아, problemListParams.ts:60의 keepKnown이 `?status=<새값>`을 버려 필터가 무시되고 ProblemFilters.tsx:134의 체크박스도 안 그려진다.

contracts/problems-list-proposal.md:3 — minor — 이 PR이 같은 문서의 78·146행에서 `provisional.ts` 참조를 `openapi.yaml`로 고쳤으나, 3·6·26행은 여전히 `web/src/api/provisional.ts`에 목록 타입(Difficulty·ProblemSummary·Page)이 있다고 말한다; 이 PR에서 그 타입들은 provisional.ts에서 삭제됐고 14~15행대로라면 openapi.yaml이 생긴 지금 이 문서 자체가 없어질 대상이다 — 실패 시나리오: 독자가 26행을 따라 `provisional.ts`를 열면 AuthUser·LoginRequest만 있어 문서가 설명하는 타입을 찾지 못하고, 실제 위치(`web/src/api/types.ts`·`openapi.yaml`)는 문서 어디에도 없다.

web/src/mocks/handlers.ts:47 — minor — 머리 주석 "명세(#2)가 확정되면 응답 형태를 실제 명세에 맞춘다"가 그대로인데, 이 PR로 핸들러는 생성 타입(`DIFFICULTY_RANK`·`Difficulty`·`SolveStatus`)을 import하고 응답은 이미 계약의 ProblemPage 모양이다; 커밋 bd1459e의 목적이 주석 드리프트 제거인데 이 파일의 드리프트는 남았다 — 실패 시나리오: 목 응답이 계약과 어긋나는 버그가 생겼을 때 이 주석을 읽은 개발자가 "아직 명세 전이라 맞출 단계가 아니다"로 오해해 수정을 미룬다.

판정: approve 가능
