The added contract and generated types are structurally consistent, but the in-place tag-edit policy conflicts with the existing foreign-key protection for report recommendations.

Review comment:

- [P2] Handle recommendation-backed tags before editing in place — contracts/openapi.yaml:862-865
  If a report recommendation references tag A on the latest version, replacing A with B while leaving the limits unchanged follows this in-place path and still satisfies the publish conditions. However, the existing composite foreign key in [`V1__initial_schema.sql`](api/src/main/resources/db/migration/V1__initial_schema.sql#L266-L267) prevents removing that `problem_version_tags` association. Define a version-fork or explicit conflict policy for recommendation-backed tag removals; otherwise an otherwise-valid edit fails at the database constraint.