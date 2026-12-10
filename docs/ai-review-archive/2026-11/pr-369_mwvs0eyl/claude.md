contracts/openapi.yaml:10 — minor — `plan`을 `required`로 올렸지만 같은 설명(14행)과 `AiRequest.tsx:72`는 서버가 아직 `plan`을 보내지 않는다고 전제하며, 실제 `api/.../ai/AiQuota.java` 레코드에도 `plan` 필드가 없다. 생성 타입(`schema.d.ts:108`)은 비선택 `plan: "FREE" | "PRO"`라 타입과 런타임이 어긋난다 — 실패 시나리오: 다음 작업자가 `PLAN_LABEL[quota.plan]`처럼 `plan`을 그대로 쓰는 코드를 더하면 typecheck는 통과하지만 현재 서버 응답에서는 `undefined`가 들어가 빈 문구·예외가 난다. 계약을 `plan?`(선택)으로 두거나 #321 서버 반영과 함께 required로 올리는 쪽이 안전하다.

contracts/openapi.yaml:12 — minor — `AiQuota` 설명이 근거로 가리키는 `docs/AI_FEATURES.md` 8절(149행)과 `docs/database-schema.md`(62행)는 여전히 "하루 20회(서버 설정 `LLM_DAILY_LIMIT`)"라 이번에 바꾼 `limit` 설명("무료 3, 프로 30")·feature-spec과 어긋난다 — 실패 시나리오: 서버 작업자가 #321에서 계약이 가리키는 AI_FEATURES 8절을 기준으로 구현하면 요금제별 한도가 빠진 채 20회 단일 한도로 남는다.

판정: approve 가능
