진행 상황: 컴포넌트·스키마·픽스처 확인을 마쳤고, 발견 사항을 정리해 출력합니다.

web/src/features/report/ReportPage.tsx:147 — minor — `ready`를 `remainingProblemCount === 0`으로만 판정해, 0도 아니고 양수도 아닌 값(음수)이 오면 EmptyState도 표도 안 그려지고 제목만 남는다. 기존 코드는 `> 0`의 else 분기라 표를 그렸다 — 실패 시나리오: 서버 버그로 `remainingProblemCount: -1`이 오면 로딩도 오류도 아닌데 화면에 "학습 리포트" h1만 덩그러니 남고 사용자는 왜 비었는지 알 수 없다. `<= 0`으로 두면 기존 동작이 유지된다.
web/src/features/report/ReportPage.tsx:99 — minor — `padding="lg"`(p-8)가 바로 아래 `className`의 `px-6 pt-9 pb-0`로 네 변 모두 덮여 효과가 없다. 죽은 prop이라 읽는 사람이 패딩을 오해한다 — 실패 시나리오: 나중에 `padding="md"`로 바꿔도 아무 변화가 없어 디버깅 시간을 쓴다. `padding` prop을 빼거나 className의 패딩을 지워 한쪽만 남기는 게 맞다.
web/src/features/report/ReportPage.test.tsx:79 — minor — 권유 버튼 href를 `/^\/problems\?tag=/`로만 검사해 slug가 실제로 들어가는지 확인하지 않는다 — 실패 시나리오: `tag=${weakest.name}`이나 `tag=${undefined}`로 회귀해도 `/problems?tag=` 접두가 맞아 테스트가 통과하고, 문제 목록은 0건 EmptyState로 떨어진다. `'/problems?tag=dp'`로 정확히 비교하면 잡힌다.
판정: approve 가능
