web/src/features/admin/TestCasesTab.tsx:176 — minor — ZIP 크기 초과로 클라이언트에서 막는 경로는 `zipError`만 세우고 `readZip.error`·`save.error`·`notice`를 지우지 않아, 이 PR이 고치려던 "어느 결과가 지금 상태인지 알 수 없는" 상태가 다시 생긴다 — 실패 시나리오: 서버가 ZIP_INVALID로 거절한 알림이 떠 있는 상태에서 10MiB 넘는 ZIP을 고르면 "폴더 이름이 달라요"와 "ZIP 파일은 10MiB까지예요" 두 alert가 동시에 남는다.

web/src/features/admin/TestCasesTab.tsx:104 — minor — effect 의존성에 `dirty`가 있어, 글자가 아닌 편집으로 폼이 다시 깨끗해지는 순간(종류 select를 원래대로 되돌림, 행 더하기 뒤 그 행 지우기) `form.reset`이 재실행돼 useFieldArray id가 새로 생기고 모든 `<li>`가 remount된다 — 실패 시나리오: 관리자가 2번·5번 행을 펼쳐 놓고 3번 행 종류를 비공개→공개 예제로 되돌리면 펼친 행이 전부 접히고 select 포커스가 사라진다.

web/src/features/admin/TestCasesTab.tsx:226 — minor — `cases.error`가 있으면 `cases.data`가 있어도 폼 전체를 ErrorState로 바꾼다. 다른 탭의 문제 저장이 일으키는 배경 재조회가 실패해도 같은 분기를 타서 저장 전 편집이 화면에서 사라진다(값은 폼에 남지만 펼침 상태는 잃는다) — 실패 시나리오: ZIP으로 3개를 읽어 둔 뒤 기본 정보 탭에서 제목을 저장했는데 test-cases 재조회가 503(재시도 포함)으로 끝나면, 케이스 탭에 돌아왔을 때 표 대신 오류와 '다시 시도'만 보인다.

web/src/features/admin/TestCasesTab.tsx:198 — minor — 저장 한 번에 바이트를 두 번 센다. zod refine이 행마다 input·output을 TextEncoder로 인코딩한 직후 `totalBytesError`가 같은 값을 다시 인코딩한다(최대 10MiB×2). 한 번 세어 행별·합계 오류를 함께 내면 된다 — 실패 시나리오: 10MiB에 가까운 케이스를 저장할 때 검사 단계가 두 배로 걸려 저장 버튼 반응이 눈에 띄게 늦어진다.

web/src/features/admin/AdminProblemFormPage.tsx:121 — minor — `keepDirtyValues`는 `dirtyFields`를 지우지 않는데 `handleSubmit`도 지우지 않으므로, 문제 자체를 저장한 뒤의 재조회에서도 고쳤던 칸은 서버 값으로 맞춰지지 않는다(이전에는 저장 뒤 reset으로 정규화됐다) — 실패 시나리오: 제목을 " 두 수의 합 "처럼 공백 섞어 저장하면 서버는 trim된 값을 저장하지만 화면은 새로고침 전까지 공백 든 제목을 계속 보여 준다.

판정: approve 가능
