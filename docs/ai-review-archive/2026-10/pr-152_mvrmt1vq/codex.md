ZIP handling bypasses decompression limits for ignored entries and inconsistently validates malformed input. The request-size limit also rejects valid test-case payloads after JSON escaping. Java tests could not be run because no JDK is installed.

Full review comments:

- [P2] Bound decompression of ignored ZIP entries — api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:68-69
  When an uploaded ZIP contains a highly compressed directory or ignored metadata entry, `continue` bypasses the byte limits. The next `getNextEntry()` implicitly drains and decompresses that entry, so an archive below the upload limit can force gigabytes of decompression without reaching `MAX_TOTAL_BYTES`. Apply a bounded decompression budget to ignored entries as well.

- [P2] Allow for sixfold JSON escaping in the request limit — api/src/main/java/com/codingmon/api/RequestSizeLimitFilter.java:29-29
  Valid test-case text can expand sixfold in JSON, not just twofold. For example, five inputs containing 1 MiB of vertical tabs each satisfy all decoded size limits, but `JSON.stringify` produces over 30 MiB and this filter rejects the save with 413. Such content also passes ZIP import, breaking the import-to-save workflow. Budget for worst-case escaping plus JSON framing while retaining the decoded limits.

- [P2] Reject NUL characters during ZIP import — api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:125-128
  A file containing NUL bytes is valid UTF-8, so this decoder accepts it and the ZIP endpoint returns 200. However, `checkTestCases` rejects the returned content on PUT, leaving an apparently successful import that cannot be saved. The shared `TestCasesInvalid` contract also specifies 400 for NUL characters. Apply that validation before returning imported cases.

- [P2] Handle ZIP filename decoding failures as invalid uploads — api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:92-93
  If an entry name contains invalid UTF-8 bytes, including names from some legacy-encoded ZIPs, `ZipInputStream.getNextEntry()` throws `IllegalArgumentException`, not `IOException`. This escapes the handler and produces 500 instead of 400 `ZIP_INVALID`; even ignored metadata filenames can trigger it before `ignored(name)` runs. Translate filename-decoding failures into the invalid-ZIP response.