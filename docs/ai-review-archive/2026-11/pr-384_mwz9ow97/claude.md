web/src/features/solve/suspectHighlight.ts:54 — minor — 들여쓴 의심 줄 맨 앞에서 Enter를 치면 CodeMirror 기본 Enter(insertNewlineAndIndent)가 커서 뒤 공백을 지우며 `{from: line.from, to: line.from+들여쓰기, insert: "\n"+들여쓰기}`로 바꿔 `a < b`가 되어 `a === b` 예외에 걸리지 않고 touched로 판정된다. 테스트는 들여쓰기 없는 줄에 원시 `"\n"`만 넣어 이 경로를 못 본다 — 실패 시나리오: Python 제출의 의심 줄이 `    print(n)`(함수 안)일 때 Home→Enter로 위에 빈 줄을 넣으면 코드는 그대로 내려갔는데 노란 표시와 안내 문구가 사라진다

web/src/features/solve/suspectHighlight.ts:43 — minor — `inserted.lines > 1`만으로 "위에 줄 넣기"로 간주해, 줄 맨 앞에 끝이 줄바꿈이 아닌 여러 줄 텍스트를 넣으면 마지막 조각이 의심 줄 내용 앞에 붙어 그 줄이 고쳐졋는데도 표시가 남는다 — 실패 시나리오: 의심 줄 `print(n)` 맨 앞에 `x = 0\ny = `를 붙여 넣으면 `y = print(n)`으로 바뀐 줄이 여전히 노란 줄로 칠해진다

web/src/features/solve/SolveHints.tsx:97 — minor — 요약·의심 줄 배지 블록이 AnalysisPanel.tsx:65-79의 `Explanation`과 문구(`의심되는 줄 · N번`)·조건까지 같은 마크업을 따로 복제하고, `lines` 계산도 한쪽은 호출자(SolvePage)·한쪽은 내부에서 한다. facts/guesses를 뺀 변형을 `Explanation`에 옵션으로 두면 한 곳이다 — 실패 시나리오: 의심 줄 배지 문구나 범위 필터를 바꿀 때 결과 화면과 풀이 화면이 다른 문구·다른 줄을 보이게 된다

판정: approve 가능
