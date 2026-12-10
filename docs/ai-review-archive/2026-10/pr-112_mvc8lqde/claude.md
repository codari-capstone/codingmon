Verification is done; writing up the findings now.

web/src/features/problems/ProblemListPage.tsx:114 — major — `pages`를 `fresh`(placeholder가 아닌 응답)로만 계산해 keepPreviousData 구간에서는 항상 1이 되고, 205행의 `pages > 1` 조건으로 ProblemPagination이 매 페이지·필터 전환마다 언마운트됐다가 다시 마운트된다 — 실패 시나리오: 키보드 사용자가 '다음' 버튼에 포커스를 두고 Enter를 누르면 새 응답이 오기 전까지 nav가 사라져 포커스가 body로 떨어지고, 응답 후 다시 그려져도 포커스는 돌아오지 않아 매 페이지마다 Tab으로 끝까지 다시 내려가야 한다. 표는 opacity-60으로 유지하면서 그 아래 페이지 버튼 줄만 사라졌다 나타나 레이아웃이 뛴다.

web/src/features/problems/ProblemPagination.tsx:21 — minor — 이전·번호·다음 버튼이 Button 기본 크기(h-8, 32px)로 그려지고 프로젝트가 다른 모든 버튼에 거는 `min-h-11`(44px 터치 영역, 2.5.5)이 없다 — 실패 시나리오: 320px 화면에서 번호 버튼이 gap-1로 붙어 있어 손가락으로 '2' 대신 '3'이나 '…' 옆 '20'을 누르기 쉽다.

web/src/features/problems/ProblemPagination.tsx:48 — minor — 지금 보고 있는 페이지 번호 버튼도 눌리고 `onPageChange(page)`를 그대로 올려 같은 주소로 재이동하며 `window.scrollTo`까지 실행된다 — 실패 시나리오: 2페이지에서 aria-current가 걸린 '2페이지' 버튼을 실수로 누르면 아무 변화 없이 화면이 맨 위로 튀어 오른다.

web/src/features/problems/ProblemListPage.tsx:105 — minor — jsdom은 `window.scrollTo`를 구현하지 않고 `src/test/setup.ts`도 이를 목으로 대체하지 않아, '다음'을 누르는 모든 단위 테스트가 "Not implemented: window.scrollTo" console.error를 남긴다 — 실패 시나리오: `npm test` 출력에 ProblemListPage 페이지 테스트마다 jsdom 오류가 찍혀 실제 회귀 로그가 묻힌다.

web/src/features/problems/problemListParams.ts:76 — minor — `parsePage`는 `Number.isInteger`만 보므로 `1e300` 같은 값도 통과시키고, toQuery가 `page=1e+300`으로 보내 서버가 400("page 범위 밖")을 준다. 범위 밖 자가 치유는 200 빈 응답에만 동작한다 — 실패 시나리오: 손으로 `/problems?page=1e300`을 열면 마지막 페이지로 되돌리는 대신 ErrorState가 뜬다.

web/src/features/problems/ProblemListPage.tsx:172 — minor — 스켈레톤이 8줄인데 한 페이지가 20줄이 되어 첫 로딩에서 표가 2.5배로 늘어나며 아래 내용이 밀린다 — 실패 시나리오: 느린 네트워크에서 8줄 스켈레톤이 보이다가 20줄 표로 바뀌면서 페이지 버튼과 푸터 위치가 크게 뛴다.

web/src/mocks/handlers.ts:86 — minor — 주석은 "size 기본 20(최대 20)"이라고 적지만 `Number(query.get('size') ?? 20)`을 그대로 slice에 써 상한을 두지 않고, NaN이면 빈 목록을 돌려준다 — 실패 시나리오: 테스트가 `size: 100`으로 호출하면 목은 25개를 다 주고 실제 서버는 400을 줘, 목에서만 통과하는 테스트가 생긴다.

판정: 수정 필요
