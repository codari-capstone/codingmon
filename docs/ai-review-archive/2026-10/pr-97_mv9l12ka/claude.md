계획: 필요한 코드는 모두 확인했으므로 추가 조회 없이 결과를 정리한다.

api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:55 — minor — `findForUpdateById(...).orElseThrow()`가 인자 없는 형태라 사용자 행이 없으면 NoSuchElementException(500)이 나고, 같은 클래스의 `refresh()`가 401로 맞추는 것과 어긋나며 `AccountService.login`의 `catch (ResponseStatusException)`에도 잡히지 않음 — 실패 시나리오: 로그인 중 `findByEmail`로 사용자를 읽은 뒤 `issue()`가 행을 잠그기 전에 그 사용자 행이 삭제되면(코드 주석이 전제하는 탈퇴, 또는 운영자 DB 삭제) LOGIN_FAILED 401 대신 500이 응답됨
api/src/main/java/com/codingmon/api/auth/PasswordResetService.java:80 — minor — 이메일 기준 벌크 UPDATE 뒤 id를 얻기 위해 `lower(email)`로 같은 행을 다시 조회하고 RESET_EXPIRED 분기가 두 곳으로 갈림. 먼저 `findByEmail`로 id를 읽고 id 기준 UPDATE(version·passwordHash 조건 유지) 한 번으로 줄이면 조회 1회와 분기 하나가 사라짐 — 실패 시나리오: 동작 오류는 아니며, 재설정마다 users 테이블에 불필요한 조회가 한 번 더 실행됨
판정: approve 가능
