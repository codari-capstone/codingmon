web/src/app/router.tsx:106 — minor — 바로 위 기존 주석(100~102행)은 "대시보드가 오면 그쪽이 index가 되고 목록은 'problems'로 내려간다"인데 새 주석은 "대시보드를 index로 올리지 않는다"라 같은 블록 안에서 서로 반대다 — 실패 시나리오: 다음 작업자가 위 주석을 보고 대시보드를 index로 올리고 문제 목록을 'problems'로 옮기면 AppHeader의 `/admin` 링크(end: true)와 e2e(admin.spec의 `/admin` → '문제 관리')가 깨진다
web/src/features/admin/AdminMembersPage.tsx:611 — minor — 가입일 '—' 안내 문단이 로딩·오류·빈 결과와 무관하게 항상 그려진다(표는 `data && !error && !isPending`일 때만 그리는데 안내는 조건이 없다) — 실패 시나리오: 목록 요청이 401/500으로 실패하면 ErrorState 아래에 화면에 없는 '가입일' 열을 설명하는 문장이 남고, 빈 결과("조건에 맞는 회원이 없어요")에서도 같은 문장이 남는다
판정: approve 가능
