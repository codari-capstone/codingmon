web/src/features/ai/analysisQuery.ts:115 — minor — `learning-stats`(reportQuery.ts staleTime 0)와 `problem-history`(historyQuery.ts ALWAYS_FRESH=0) 쿼리는 마운트마다 새로 받으므로, 결과 화면에서 비활성 쿼리를 invalidate하는 두 줄은 실질적 무효화 효과가 없고 "캐시를 들고 있으면 옛 숫자가 보인다"는 주석 근거도 맞지 않음(invalidate는 데이터를 지우지 않아 마운트 직후 옛 값이 잠깐 보이는 것은 동일). 테스트(HintSteps.test.tsx:188)가 이 중복 동작을 고정하고 있어 단순화 여지 — 실패 시나리오: 동작 실패는 없음. 힌트를 연 뒤 통계·기록 화면으로 가면 staleTime 0 때문에 어차피 다시 받으므로 두 줄과 해당 테스트를 지워도 화면 결과가 같음(반대로 나중에 staleTime을 늘리려는 의도라면 주석을 그렇게 고쳐야 함)

판정: approve 가능
