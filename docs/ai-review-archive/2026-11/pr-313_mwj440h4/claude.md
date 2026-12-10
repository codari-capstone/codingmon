web/src/features/admin/AdminTagsPage.tsx:31 — minor — slug는 name과 달리 `.trim()`을 거치지 않아 앞뒤 공백이 붙은 값이 형식 오류로 떨어진다. 서버(AdminConceptTagController)도 slug는 strip하지 않으므로 화면에서 지워 보내도 계약과 어긋나지 않는다 — 실패 시나리오: 관리자가 "binary-search "(끝에 공백)를 붙여넣고 등록하면 보이지 않는 공백 때문에 "영문 소문자·숫자를 - 로 이어 주세요" 오류만 떠 원인을 알기 어렵다
web/src/features/admin/AdminTagsPage.tsx:119 — minor — 빈 목록 안내 "오른쪽에서 첫 태그를 등록해 주세요"는 lg 미만 폭에서 틀린 말이다. 110줄의 `lg:grid-cols-[...]`가 lg 미만에서는 한 열로 쌓여 폼이 목록 아래에 온다 — 실패 시나리오: 태그가 하나도 없는 상태에서 1024px 미만 창으로 열면 오른쪽에 아무것도 없고 등록 폼은 목록 아래에 있다
판정: approve 가능
