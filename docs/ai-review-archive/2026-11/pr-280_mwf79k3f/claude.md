Checks are complete. No server-side rendering and no e2e dependencies on the changed classes, so I'm writing up the findings now.

web/src/features/solve/editorSettings.ts:76 — major — `getEditorSettings`는 캐시된 `current`만 돌려주고 localStorage를 다시 읽지 않는데, storage 리스너는 `useEditorSettings` 구독자가 있을 때만 붙는다(91~97행). 구독자가 없는 동안(에디터·설정 화면이 안 떠 있을 때) 다른 탭이 바꾼 값은 영영 못 받고, 그 뒤 `updateEditorSettings`는 낡은 스냅샷 위에 patch를 얹어 다시 저장한다 — 실패 시나리오: 탭 A가 문제 목록에 있는 동안 탭 B에서 글꼴 18px·기본 언어 C++로 바꿈 → 탭 A에서 문제를 열면 `preferred`가 PYTHON이고 에디터도 14px로 열림 → 탭 A 화면 설정에서 줄 번호만 끄면 `{fontSize:14, language:'PYTHON', lineNumbers:false}`가 localStorage에 써져 탭 B의 변경이 덮인다
web/src/features/solve/CodeEditor.tsx:48 — minor — `useEditorSettings`를 CodeEditor 자체에서 읽으므로 관리자 정답 코드 편집기(SolutionsTab.tsx:335)에도 글꼴·줄 번호·줄바꿈·들여쓰기 설정이 그대로 적용되는데, 설정 화면 문구(MyDisplayPage.tsx:73)와 feature-spec UX-07은 "문제 풀이 화면의 에디터"에만 적용된다고 적혀 있다 — 실패 시나리오: 관리자가 풀이 화면용으로 줄 번호를 끄고 줄바꿈을 켜면 정답 코드 편집기도 줄 번호 없이 줄바꿈된 채 열려 설명과 동작이 어긋난다
판정: 수정 필요
