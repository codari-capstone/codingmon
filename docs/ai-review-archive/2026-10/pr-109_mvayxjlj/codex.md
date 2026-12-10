Blank enum filter elements can cause an unhandled exception in the new endpoint. Backend tests could not be run because the environment has no Java runtime.

Review comment:

- [P2] Reject blank enum filter elements before mapping them — api/src/main/java/com/codingmon/api/problem/ProblemRepository.java:69-71
  A request such as `/api/problems?difficulty=EASY&difficulty=` binds the blank enum element as null. `orEmpty` only handles a null list, so `Enum::name` throws a `NullPointerException`, returning 500 instead of a validation response. The same issue affects repeated `status` parameters for authenticated requests. Validate or remove null elements before passing these filters to the repository.