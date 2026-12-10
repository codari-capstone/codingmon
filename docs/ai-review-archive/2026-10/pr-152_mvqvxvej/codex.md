The ZIP-import path bypasses decompression limits for skipped entries and mishandles invalid imports, while the request-size allowance rejects some valid case lists. Java is unavailable in this environment, so the Spring tests could not be run.

Full review comments:

- [P2] Bound decompression of ignored ZIP entries — api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:68-69
  When an uploaded archive contains a highly compressed `.DS_Store`, `__MACOSX/` file, or directory entry with data, this branch bypasses every decompressed-byte limit. The next `ZipInputStream.getNextEntry()` implicitly drains and decompresses the skipped entry, so an upload below 10MiB can cause gigabytes of inflation without increasing `total`. Bound the discarded data too, rather than letting the stream drain it unchecked.

- [P2] Account for sixfold JSON escaping in the request limit — api/src/main/java/com/codingmon/api/RequestSizeLimitFilter.java:27-29
  Valid non-NUL control characters expand to six-byte JSON escapes, not just the twofold expansion allowed here. For example, five cases each containing 1MiB of U+0001 in both input and output satisfy every case limit, but `JSON.stringify` produces a roughly 60MiB body that this filter rejects with 413. This also prevents saving such cases after successful ZIP import. Size the transport allowance for worst-case JSON escaping while retaining the decoded-content limits.

- [P2] Translate ZIP filename decoding failures into a client error — api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:92-93
  If an archive contains invalid UTF-8 filename bytes, `ZipInputStream.getNextEntry()` throws `IllegalArgumentException`, which this `IOException` handler does not catch. Such an upload therefore produces an unhandled 500 instead of the documented 400 `ZIP_INVALID`; legacy-encoded wrapper-folder names can trigger this even when case contents are valid UTF-8. Handle filename-decoding failures as invalid archives as well.

- [P2] Reject NUL-containing cases during ZIP import — api/src/main/java/com/codingmon/api/problem/AdminProblemController.java:107-107
  A ZIP containing U+0000 in an input or output currently returns 200 because NUL is valid UTF-8 and this path never invokes `checkTestCases`. Sending the returned list unchanged to the save endpoint then fails with 400, leaving the documented import-then-save workflow with unsaveable cases. Apply the shared case validation before returning the imported list so NUL-containing files are rejected during import.