web/src/features/mypage/MyNav.tsx:80 — minor — 가운데 맞춤이 pathname 바뀔 때만 돌아 lg 이상(세로 메뉴, 넘침 없음)에서 lg 미만으로 폭이 줄면 scrollLeft가 0인 채 남는다 — 실패 시나리오: 태블릿 가로(1024px)에서 /me/display를 열어 세로 메뉴 상태에서 효과가 일찍 반환된 뒤 세로로 회전(768px)하면 가로 탭으로 바뀌지만 다시 밀지 않아 '화면 설정' 탭이 오른쪽에 잘린 채 보인다

판정: approve 가능
