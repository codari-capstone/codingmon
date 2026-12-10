The sample-result contract permits incorrect expected-versus-actual comparisons when the published problem version changes. Query-level checks confirmed the mismatch; Spring tests could not be run because Java is unavailable.

Review comment:

- [P2] Bind sample-result pairing to the executed problem version — api/src/main/java/com/codingmon/api/submission/SubmissionRepository.java:34-37
  If a new problem version is published after the solve page loads, `queue()` selects the new version, while the page retains the old examples. This response includes neither the executed version nor its inputs/expected outputs, so the documented ordinal pairing silently associates results with different examples. Test cases are version-specific ([database-schema.md:69](docs/database-schema.md#L69)). Return the executed version's sample data, or expose and validate version information so clients can detect the mismatch before displaying comparisons.