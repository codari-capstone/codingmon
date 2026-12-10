The admin exemption preserves concurrency enforcement, but its nullable response fields are incompatible with the existing API contract and web consumers. Java tests could not be run because Java is unavailable.

Review comment:

- [P2] Update quota contract and consumers before emitting null — api/src/main/java/com/codingmon/api/ai/AiQuota.java:10-11
  For ADMIN accounts, these nulls violate the non-null integer schema in `contracts/openapi.yaml` and break existing quota displays: `AiRequest` renders `null / null`, while `AdminMemberDetailPage` passes a null maximum to `Progress`, which coerces it to zero. Update the contract, regenerate client types, and handle unlimited quotas in both consumers before emitting this representation, following the repository’s [contract-change guidance](docs/collaboration.md#L134-L136).