web/src/components/ui/code-block.tsx:42 — minor — `title ?? language`를 42행에서 계산하고 46행에서 `heading`으로 다시 계산한다. `heading`을 먼저 구해 `headingLevel && heading`으로 쓰면 한 곳으로 모인다 — 실패 시나리오: 머리줄 글자의 출처를 한쪽(예: 46행에 다른 대체값 추가)만 고치면 h 태그 여부와 실제 글자가 어긋나 빈 h2나 글자 있는 span이 그려진다

판정: approve 가능
