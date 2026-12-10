Although documentation-only, the patch defines an implementation contract that permits hidden-test input disclosure and incorrectly rejects some successful executions. Both rules should be corrected before implementation.

Full review comments:

- [P1] Keep hidden-test stderr out of public compiler messages — docs/judge-verdict-mapping.md:45-45
  A submission can pass the public samples, then use `sys.exit('SyntaxError: ' + repr(data))` on other inputs, where `data` contains the input it read. This produces exit code 1 without a traceback, so this rule copies hidden input into `compiler_message`, which section 7 explicitly allows displaying. That bypasses the privacy requirement in `docs/AI_FEATURES.md:163`. Keep hidden-case stderr private regardless of this heuristic, or obtain publishable syntax diagnostics through a separate pre-execution syntax check.

- [P2] Restrict the stderr memory heuristic to failed executions — docs/judge-verdict-mapping.md:49-49
  This condition also matches successful status-3 executions and runs before output comparison. A C++ solution that catches `std::bad_alloc`, logs the diagnostic, and successfully computes a fallback answer would therefore receive `MEMORY_LIMIT_EXCEEDED` despite producing the correct output. Contrary to the explanation below the table, this can change an accepted result, not just a runtime-error classification. Require a failed runtime status before applying this stderr-only heuristic.