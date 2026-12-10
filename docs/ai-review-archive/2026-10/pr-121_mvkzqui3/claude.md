contracts/openapi.yaml:724 — minor — openapi.yaml에 description을 추가했지만 자동 생성물인 web/src/api/schema.d.ts(437~438행)는 재생성하지 않아 두 필드의 `@description` 주석이 빠진 채 명세와 어긋남(타입 자체는 동일, CI에 동기화 검사 없음) — 실패 시나리오: 다음 사람이 `npm run gen:api`를 돌리면 이 PR과 무관한 diff가 생성물에 섞여 들어가고, 그 전까지는 프론트 IDE 힌트에서 inputDescription/outputDescription이 Markdown·수식 문자열이라는 정보를 볼 수 없다
판정: approve 가능
