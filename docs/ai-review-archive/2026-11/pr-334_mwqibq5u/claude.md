contracts/openapi.yaml:779 — major — '지울 빌링키' 목록 확인이 잠금 밖 1단계에서만 이뤄지고, 웹훅 `Transaction.Failed`(1723)·스케줄러의 실패 확정은 3단계와 달리 "이번 요청의 빌링키와 같으면 지우지 않는다" 예외 없이 그 키를 목록에 넣으며, 스케줄러는 지울 때 그 키가 살아 있는 구독·PENDING 결제의 키인지 다시 확인하지 않는다(803) — 실패 시나리오: 같은 빌링키 K로 다시 보낸 요청이 1단계를 통과한 직후 웹훅이 이전 PENDING 결제의 실패를 확정하며 K를 목록에 넣음 → 요청은 2단계에서 K로 새 결제를 만들어 성공하고 구독이 K에 묶임 → 몇 분 뒤 스케줄러가 K를 포트원에서 지움 → 다음 갱신 결제가 실패해 사용자가 아무 잘못 없이 `PAYMENT_FAILED`로 떨어짐

contracts/openapi.yaml:4153 — major — `AdminUserSummary.subscription`이 `Subscription`을 그대로 쓰는데 `customerId`가 필수 non-null string이고 "처음 필요할 때 만들어 저장"(3709)이라, 회원 목록 GET이 페이지의 모든 회원에게 고객 ID를 생성·저장하는 쓰기를 하거나 `required`를 어겨야 한다 — 실패 시나리오: 관리자가 회원 목록을 열 때마다 구독한 적 없는 회원 20명에게 `cus-{UUID}`가 만들어져 `UPDATE … WHERE customer_id IS NULL`이 실행되거나(GET의 부작용, 사용자 행 갱신 경합), 구현이 null을 돌려 스키마를 어겨 생성된 클라이언트 타입이 깨짐. 관리자 화면용 스키마에서 `customerId`를 빼거나 nullable로 두어야 함

contracts/openapi.yaml:2607 — minor — `paymentNeedsCancel=true`의 `totalElements`는 '회원 수'인데 ADM-12(docs/feature-spec.md:129)는 '취소가 필요한 결제 N건'으로 보여 주고, `counts`(2596)가 이 필터를 반영하는지도 미정의 — 실패 시나리오: 한 회원에 취소 필요 결제가 2건이면 대시보드가 '1건'으로 표시해 운영자가 하나만 취소하고 넘어감

contracts/openapi.yaml:794 — minor — "지금까지 결제한 개월 수"가 취소(`CANCELLED`)된 지난 기간 결제를 포함하는지 미정의. 웹훅은 "지난 기간의 결제면 구독은 그대로 둔다"(1721)고 하지만 PAID만 세면 기간이 당겨짐 — 실패 시나리오: 월간 3개월째(P1·P2·P3 PAID) 운영자가 지난달 결제 P2를 콘솔에서 취소 → 구독 상태는 그대로인데 개월 수가 3→2가 되어 `currentPeriodEnd`가 한 달 앞으로 가 기간이 즉시 끝나고, `ACTIVE`면 스케줄러가 바로 갱신 결제를 시작함

contracts/openapi.yaml:2743 — minor — 정지는 `ACTIVE`만 `CANCEL_SCHEDULED`로 바꾸고, 정지 시점의 결과 모르는 첫 결제(PENDING)는 다루지 않는다. 웹훅 `Transaction.Paid`(1715)·스케줄러는 "첫 결제가 결제됐으면 구독을 시작"하므로 정지된 회원이 `ACTIVE`가 됨 — 실패 시나리오: 첫 결제가 503 `PAYMENT_UNAVAILABLE`로 남은 회원을 관리자가 정지 → 웹훅으로 결제 확정 → `ACTIVE` 구독 생성 → 회원은 로그인할 수 없어 해지하지 못하고 기간마다 갱신 결제가 계속 나감

contracts/openapi.yaml:3694 — minor — `cycle`은 "`NONE`이면 null"만 정하고 `PAYMENT_FAILED`일 때 값(null인지 마지막 주기인지)이 미정의. `currentPeriodEnd`·`nextCycle`은 그 상태를 명시함 — 실패 시나리오: 서버는 마지막 주기를 돌려 주고 화면·테스트는 null을 기대해 ADM-14 요금제 칸이 '프로 월간 + 결제 실패'와 '무료 + 결제 실패'로 구현마다 갈림

판정: 수정 필요
