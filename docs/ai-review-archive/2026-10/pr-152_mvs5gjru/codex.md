ZIP import can successfully return case data that the save endpoint rejects. Runtime tests could not be run because Java is unavailable.

Review comment:

- [P2] Validate ZIP case contents before returning them — api/src/main/java/com/codingmon/api/problem/AdminProblemController.java:107-107
  If an otherwise valid ZIP contains a NUL byte in an `.in` or `.out` file, decoding succeeds and this endpoint returns 200. However, saving the returned list immediately fails because `checkTestCases` rejects NUL characters. This produces an apparently successful import that cannot be saved and violates the documented NUL rejection behavior. Apply the shared content validation to imported cases before returning them.