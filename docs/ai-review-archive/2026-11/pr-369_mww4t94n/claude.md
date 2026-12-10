diff와 head/base 코드 대조를 마쳤다. 결과를 정리한다.

web/src/mocks/handlers.ts:342 — minor — `maxHintLevel`을 응답에만 싣고 목의 힌트 열기와 `HintSteps.tsx`는 이 값을 읽지 않아, 무료 사용자에게 2·3단계 버튼이 그대로 보이고 목은 열어 준다(서버는 `AnalysisService.java:93`에서 403 `HINT_PLAN_REQUIRED`). 목과 서버의 동작이 갈려 개발 중에는 이 공백이 드러나지 않는다 — 실패 시나리오: 무료 사용자가 1단계를 연 뒤 '2단계 방향 보기'를 누르면 실제 서버에서는 403을 받아 `problemMessage`가 "다음 단계 힌트는 프로에서 열 수 있어요"를 빨간 오류로만 보이고 AI-04가 정한 '프로 시작하기' 안내는 없다. 같은 조작을 목에서 하면 2단계가 열린다.

판정: approve 가능
