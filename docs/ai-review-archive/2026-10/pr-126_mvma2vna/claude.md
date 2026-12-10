지금까지 확인한 내용으로 리뷰 결과를 정리한다.

web/src/features/result/SubmissionResultPage.tsx:129 — major — 첫 조회가 5xx·네트워크 오류로 끝나면(`data` 없음, `isTransient` true) 오류 분기를 건너뛰고 `!data`로 스켈레톤을 그리며, 오류 문구·다시 시도 버튼 없이 1초 폴링만 계속된다. 테스트는 데이터를 받은 **뒤** 실패하는 경우만 본다 — 실패 시나리오: 채점 API가 503인 상태에서 `/submissions/5`를 열면 사용자는 아무 안내 없는 '제출 결과' 스켈레톤을 무한히 보고, 브라우저는 매초 503을 받는다
web/src/features/result/resultQuery.ts:65 — minor — 일시 오류로 분류된 실패(5xx·429·네트워크)에는 백오프도 상한도 없이 고정 간격으로 무한 재조회한다. 429를 받아도 같은 속도로 계속 친다 — 실패 시나리오: 특정 제출 레코드가 계속 500을 내면 탭을 닫기 전까지 매초 요청이 나가고, 서버가 429로 늦추라고 해도 폴링 속도는 그대로다
web/src/features/result/SubmissionResultPage.tsx:127 — minor — 이 분기는 `!isTransient(error)` 즉 `toUserMessage(error).retryable === false`일 때만 닿는데, `ErrorState`는 `retryable`일 때만 다시 시도 버튼을 그리므로 `onRetry`는 절대 쓰이지 않는 죽은 prop이다 — 실패 시나리오: 401·403·404 화면에서 '다시 시도'가 뜰 것으로 기대하고 `onRetry`를 고쳐도 아무 변화가 없다
web/src/features/solve/SolvePage.tsx:79 — minor — `?language=`를 마운트 때 한 번만 읽고, 라디오로 언어를 바꿔도(`setChosen`) 주소에 되쓰지 않아 URL과 화면 상태가 어긋난다 — 실패 시나리오: '다시 풀기'로 `/problems/1?language=CPP`에 도착해 Python으로 바꿔 코드를 쓰다 새로고침하면 C++ 에디터가 열려 방금 쓰던 Python 코드가 보이지 않는다
web/src/features/result/nextActions.ts:35 — minor — 풀이 화면 주소 `/problems/${problemId}?language=${language}`를 여기와 SubmissionResultPage.tsx:145에서 각각 문자열로 만든다. 주석이 "같은 곳으로 가야 한다"고 강조하면서도 한 함수로 묶지 않았다 — 실패 시나리오: 쿼리 이름을 `lang`으로 바꾸는 날 한쪽만 고쳐져 제목 링크와 다시 풀기가 다른 언어로 열린다
web/e2e/result.spec.ts:12 — minor — `login` 헬퍼와 `USER` 상수가 solve.spec.ts:4-18과 글자 단위로 같다. 공용 모듈로 빼지 않으면 로그인 흐름이 바뀔 때 spec마다 고쳐야 한다 — 실패 시나리오: 로그인 후 도착지가 `/problems`에서 바뀌면 두 spec의 `toHaveURL(/\/problems$/)`이 각각 깨진다

판정: 수정 필요
