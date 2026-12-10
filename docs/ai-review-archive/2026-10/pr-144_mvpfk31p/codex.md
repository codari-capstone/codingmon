The new update contract conflicts with an existing database constraint when removing tags referenced by learning-report recommendations. That case needs defined behavior before the contract can be implemented consistently.

Review comment:

- [P2] Account for referenced tags before requiring in-place updates — contracts/openapi.yaml:869-870
  When a learning-report recommendation references a version’s tag, removing that tag while retaining another valid tag satisfies the publication conditions but cannot be saved in place: the [existing foreign key](api/src/main/resources/db/migration/V1__initial_schema.sql#L265-L267) prevents deleting the referenced `problem_version_tags` row. With unchanged language limits, this contract nevertheless requires an in-place update. Specify a new-version path or an explicit conflict response for this case so an otherwise valid edit does not become a database error.