web/src/components/ui/code-block.tsx:166 — minor — `highlight`는 `lineNumbers`가 true일 때만 적용되는데 prop 문서·타입에 그 의존이 없어 조용히 무시된다 — 실패 시나리오: AI 분석 화면이 `<CodeBlock code={src} highlight={[12]} />`처럼 줄 번호 없이 강조만 넘기면 아무 줄도 강조되지 않고 경고도 없다
web/src/components/ui/code-block.tsx:167 — minor — `code.split('\n')`이 끝의 개행을 빈 줄로 세어 번호가 하나 더 붙는다 — 실패 시나리오: 에디터가 저장한 `print(1)\n`을 `lineNumbers`로 보여 주면 2번 빈 줄이 추가로 그려져 실제 줄 수(1)와 다르게 보인다
판정: approve 가능
