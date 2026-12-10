web/src/features/solve/SubmitButton.tsx:51 — minor — 오류 표시 조건이 "보낸 코드 === 지금 코드"라서 입력과 무관한 실패(5xx·네트워크·404·413)도 요청 중에 한 글자라도 치면 숨겨진다. 에디터는 isPending 동안 잠기지 않는다 — 실패 시나리오: 제출을 누르고 응답을 기다리는 사이 코드를 한 글자 더 치면, 서버가 500을 돌려줘도 alert가 뜨지 않고 버튼만 '제출'로 돌아와 사용자는 실패 사실을 모른다
web/src/mocks/handlers.ts:179 — minor — problemId가 숫자가 아닌 값(예: "abc")이면 서버는 `Long` 역직렬화 실패로 code 없는 400인데, 목은 `== null` 검사만 통과시켜 183행 find에서 404 PROBLEM_NOT_FOUND를 준다. 이 PR이 맞추려는 "서버와 같은 순서·같은 code" 원칙에서 어긋난다 — 실패 시나리오: 목으로 `problemId: "1"`이나 `"abc"`를 보내는 테스트가 404 분기를 믿게 되고 실제 서버에서는 400이라 어긋난다
판정: approve 가능
