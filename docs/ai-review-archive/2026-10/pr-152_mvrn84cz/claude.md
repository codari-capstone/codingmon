확인 완료. 제출(SAMPLE_RUN·SUBMIT)은 PUBLISHED 버전만 가리키므로 초안 케이스 삭제의 FK 충돌은 없음을 확인했고, 남은 발견을 정리합니다.

api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:63 — major — `ZipInputStream.getNextEntry()`는 항목 이름이 UTF-8이 아니면 `IOException`이 아닌 `IllegalArgumentException`(malformed input)을 던지는데, 92행의 `catch (IOException)`이 잡지 못해 400 `ZIP_INVALID` 대신 500이 난다 — 실패 시나리오: 한국어 Windows에서 알집·구버전 7-Zip 등으로 `테스트케이스/sample/1.in` 폴더를 압축하면 항목 이름이 CP949로 기록되고, 업로드 시 서버가 500을 돌려 관리자는 어떤 파일이 문제인지 알 수 없다
api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:68 — minor — 폴더·`__MACOSX/`·`.DS_Store` 항목은 `continue`로 건너뛰지만 다음 `getNextEntry()`가 `closeEntry()`로 그 항목을 끝까지 풀어 버리므로, 건너뛴 항목은 `total` 상한에 걸리지 않아 주석이 말하는 압축 폭탄 방어가 적용되지 않는다 — 실패 시나리오: `__MACOSX/x` 한 항목이 10MiB 압축에 약 10GiB로 풀리는 ZIP을 올리면 요청 스레드가 수십 초 동안 inflate만 한다(관리자 권한 필요)
api/src/main/java/com/codingmon/api/problem/TestCaseZip.java:85 — minor — `toUpperCase()`가 기본 로캘을 쓴다. 터키어 로캘에서는 `"hidden"`이 `HİDDEN`이 되어 `CaseType.valueOf`가 `IllegalArgumentException`을 던지고 500이 난다. `Locale.ROOT`를 쓰거나 `"sample".equals(...)` 비교로 바꾸면 된다 — 실패 시나리오: JVM 기본 로캘이 tr-TR인 서버에서 `hidden/1.in`이 든 정상 ZIP을 올리면 500
api/src/main/java/com/codingmon/api/problem/AdminProblemRepository.java:253 — minor — `newDraft`가 test_cases를 새 초안에 복사한 직후 256행에서 그대로 전부 지운다. 210행의 `update()`도 태그·언어를 복사한 뒤 `overwrite`가 바로 지우고 다시 넣는다. 복사 대상을 호출자가 고르게 하면 불필요한 쓰기를 없앨 수 있다 — 실패 시나리오: 공개 버전에 케이스 합 10MiB가 있을 때 `PUT /test-cases`를 하면 같은 트랜잭션 안에서 10MiB를 복사하고 바로 삭제해 WAL·I/O를 두 배로 쓴다

판정: 수정 필요
