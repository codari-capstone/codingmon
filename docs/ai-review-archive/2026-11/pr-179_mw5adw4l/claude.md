web/src/features/report/ReportPage.tsx:88 — minor — '취약' 배지가 개념 이름 바로 뒤에 구분자 없이 붙어 셀의 접근 가능한 텍스트가 "동적 계획법취약"이 된다(테스트도 이 문자열을 그대로 단언) — 실패 시나리오: 스크린 리더 사용자가 개념 이름을 "동적계획법취약"이라는 한 단어로 듣고 배지 의미를 구분하지 못한다
web/src/features/report/ReportPage.tsx:99 — minor — 평균 힌트 단계·평균 시도·취약 점수를 JS number 그대로 찍어 서버가 둘째 자리까지 반올림해 보낸 값(2.50, 1.00, 0.00)의 뒷자리 0이 JSON 파싱에서 사라진다 — 실패 시나리오: 같은 열에 "2.5", "1.67", "0"이 섞여 자릿수가 들쭉날쭉하고 "소수 둘째 자리까지" 표기 규칙이 화면에서 보이지 않는다
web/src/features/report/ReportPage.test.tsx:144 — minor — 401 응답 시 `forgetSessionIfUnauthorized`가 ['me'] 캐시를 null로 만드는지 검증하는 테스트가 없다(형제 화면 SubmissionHistoryPage.test.tsx:82에는 있음) — 실패 시나리오: useEffect 분기가 실수로 제거되어도 테스트가 통과해, 세션이 끊긴 사용자가 로그인 화면으로 가지 못하고 오류 문구만 본다
판정: approve 가능
