web/src/features/ai/HintSteps.tsx:49 — minor — 잠금 안내는 분석 캐시의 `maxHintLevel`만 보는데, 결제 성공 시 CheckoutPage는 ai-quota 캐시만 reset하고 analysis 캐시는 두며(staleTime 30초, refetchOnWindowFocus 전역 false), 잠금이 버튼을 대신해 서버에 다시 물을 길(403/200 왕복)이 없다. AiRequest가 #369에서 같은 이유로 quota를 focus 시 'always' 재조회하게 한 것과 어긋난다 — 실패 시나리오: 무료 사용자가 1단계를 연 뒤 '프로 시작하기' → 결제 완료 → 30초 안에 결과 화면으로 돌아오거나, 다른 탭에서 결제하고 이 탭으로 돌아오면 프로인데도 '다음 단계 힌트는 프로에서 열 수 있어요'와 '프로 시작하기'만 보이고 2단계 버튼이 없다(새로고침 전까지).

web/src/features/ai/HintSteps.tsx:124 — minor — 403을 받은 직후에는 `planLocked`가 아직 false(낡은 maxHintLevel 3)라 `role="alert"`로 서버 문구가 한 번 그려졌다가, invalidate 뒤 재조회가 끝나면 사라진다. 주석의 "오류 문구를 겹쳐 띄우지 않는다"와 달리 스크린 리더는 오류를 읽고 화면은 곧바로 바뀐다 — 실패 시나리오: 프로가 끝난 뒤 낡은 화면에서 '2단계 방향 보기'를 누르면 '다음 단계 힌트는 프로에서 열 수 있어요'가 alert로 한 번 읽힌 뒤 같은 글의 잠금 안내로 교체된다(재조회가 느리거나 실패하면 alert가 그대로 남는다).

판정: approve 가능
