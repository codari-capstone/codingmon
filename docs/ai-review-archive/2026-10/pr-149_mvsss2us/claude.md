Verification is complete; writing up the findings now.

web/src/features/admin/AdminProblemListPage.tsx:101 — minor — `keepPreviousData`로 넘어온 묵은 빈 응답을 `isPlaceholderData` 확인 없이 빈 상태로 그린다(ProblemListPage는 `isPlaceholderData && content.length === 0`을 로딩으로 본다) — 실패 시나리오: '없는제목'으로 검색해 0건을 본 뒤 '두 수의'로 바꾸면, 새 응답이 오기 전까지 캐시 없는 새 키의 placeholder(빈 content)로 "조건에 맞는 문제가 없습니다"가 먼저 그려지고 곧 1건 표로 바뀐다. 검색 결과 0건 상태에서 5분 넘게 두고 검색어를 지우면 전체 목록 캐시가 gc되어 "아직 만든 문제가 없습니다"가 잠시 보인다.
web/src/mocks/fixtures/adminProblems.ts:72 — minor — 버전 번호를 `index + 1`로만 만들어 `problemDetails`의 `versionNo`(3번 문제는 override로 2)를 무시한다 — 실패 시나리오: 개발 목에서 /problems/3은 "문제 버전: v2"를 보여 주는데 /admin 목록의 3번 줄은 "v1"·"공개"로 보여 두 화면이 어긋난다.
web/e2e/login.ts:7 — minor — `ADMIN`을 공용 헬퍼에 추가했지만 auth.spec.ts:5의 로컬 `ADMIN`은 그대로 남아 같은 자격 증명이 두 곳에 있다(이 파일 주석이 "고칠 자리가 하나여야 한다"고 적었다) — 실패 시나리오: users.ts와 login.ts의 관리자 비밀번호를 바꾸면 admin.spec은 통과하고 auth.spec의 관리자 테스트만 로그인 실패로 깨진다.
web/e2e/admin.spec.ts:17 — minor — `toContainText('공개')`는 부분 일치라 "비공개"에도 통과한다 — 실패 시나리오: labels.ts의 PUBLISHED 문구가 잘못돼 1번 줄이 "비공개"로 그려져도 이 단언은 통과한다.
판정: approve 가능
