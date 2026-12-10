ZIP parsing bypasses decompression limits for ignored entries and mishandles some invalid inputs. The request-size limit also rejects valid test-case payloads. Backend tests could not run because Java is unavailable.

Full review comments:

- [P2] Bound decompression of ignored ZIP entries — api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:68-69
  When an upload contains a highly compressed `.DS_Store`, `__MACOSX/` file, or directory entry with data, this `continue` bypasses every decompressed-byte limit. [JDK 21's `getNextEntry()`](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/util/zip/ZipInputStream.java#L140-L164) drains the previous entry, so its entire payload is still inflated. An archive below the upload and entry-count limits can therefore consume excessive CPU. Drain ignored entries through a bounded read and enforce a total decompression budget.

- [P2] Account for sixfold JSON escaping in the request limit — api/src/main/java/com/codingmon/api/RequestSizeLimitFilter.java:27-29
  Valid test-case text can expand sixfold when JSON-encoded, rather than only doubling for newlines. For example, five inputs containing 2MiB of U+001F each, with empty outputs, satisfy every `checkTestCases` limit but serialize to approximately 60MiB and receive 413 here. This also prevents saving such cases returned by ZIP import. Allow the worst-case JSON expansion plus structural overhead so the transport limit does not reject otherwise valid case sets.

- [P2] Translate ZIP filename decoding failures into ZIP_INVALID — api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:92-93
  An archive containing a malformed UTF-8 filename, including a legacy-encoded wrapper directory, can make `getNextEntry()` throw `IllegalArgumentException` from the [JDK ZIP name decoder](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/util/zip/ZipCoder.java#L119-L122). This catch handles only `IOException`, so that invalid upload produces an unhandled 500 instead of 400 `ZIP_INVALID`. Handle filename-decoding failures at the ZIP parsing boundary as well.

- [P2] Reject NUL characters during ZIP import — api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:123-126
  UTF-8 decoding accepts byte `0x00`, so a correctly named input/output pair containing NUL is returned successfully by ZIP import. The same returned list is then rejected by `checkTestCases` when saved. This also contradicts the shared [invalid-case response contract](contracts/openapi.yaml#L1786-L1790), which requires a code-less 400 for NUL characters. Apply the NUL validation before returning imported cases.