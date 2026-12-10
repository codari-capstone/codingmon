AiQuota.java:7 — major — `limit`·`remaining`이 `Integer`가 되어 관리자에게 null을 내보내지만, 계약은 그대로임: `contracts/openapi.yaml:3336-3356`의 `AiQuota`가 이 두 필드를 required `integer`(`minimum: 0`)로 두고 nullable이 아님. `web/src/api/schema.d.ts:1964,1968`도 `number`로 생성된 상태이고 `api/README.md:40`에도 관리자 예외가 없음 — 실패 시나리오: 관리자가 `GET /api/users/me/ai-quota`를 부르거나 분석·리뷰 응답의 `quota`를 받으면 `{"limit":null,"remaining":null}`이 옴. 계약을 믿는 클라이언트(TS 타입 `limit: number`)는 null 처리 없이 그대로 숫자로 씀.

AiQuota.java:11 — major — null 한도를 웹 화면이 처리하지 못함: `web/src/features/ai/AiRequest.tsx:115`가 템플릿 문자열로 `quota.remaining`·`quota.limit`를 찍음 — 실패 시나리오: 관리자 계정으로 제출 화면의 AI 분석·리뷰 패널을 열면 "오늘 남은 AI 분석·리뷰 null / null회"가 보임.

AiQuota.java:11 — major — 관리자 회원 상세 화면도 null 한도를 처리하지 못함: `web/src/features/admin/AdminMemberDetailPage.tsx:201,205`가 `max={user.aiQuota.limit}`와 `하루 한도 {user.aiQuota.limit}회`를 그대로 씀 — 실패 시나리오: 관리자가 다른 관리자 회원의 상세를 열면 "하루 한도 회"가 보임. `Progress`(`web/src/components/ui/progress.tsx:33-52`)는 null이 들어가도 기본값 100을 쓰지 않아서 막대가 빈 채로 "5 / "만 보이고, `aria-valuetext`는 "5 / null"이 됨.

AiQuotaService.java:76 — minor — 관리자는 하루 한도를 건너뛰는 분기(`!before.admin()`)와 `usedToday`의 `admin` 컬럼을 검증하는 테스트가 diff에 없음. `AiQuotaIntegrationTest`에도 ADMIN 관련 케이스가 없음 — 실패 시나리오: 나중에 이 조건이 빠지거나 반대로 바뀌어 관리자가 다시 429를 받거나 일반 사용자가 한도를 건너뛰게 되어도 CI가 잡지 못함.

판정: 수정 필요
