The administrator exemption introduces nullable quota values without updating the API contract or existing web consumers, causing incorrect quota displays for administrators.

Review comment:

- [P2] Update quota consumers to handle unlimited administrator quotas — api/src/main/java/com/codingmon/api/ai/AiQuota.java:10-11
  For administrator accounts, these null values break the existing quota displays: `AiRequest.tsx` renders `오늘 남은 AI 분석·리뷰 null / null회`, while `AdminMemberDetailPage.tsx` passes null as the progress maximum, producing an empty bar and a missing limit. The `AiQuota` schema in `contracts/openapi.yaml` and its generated TypeScript type also still require integers. Update the contract, regenerate the types, and explicitly handle unlimited quotas in both displays alongside this response change.