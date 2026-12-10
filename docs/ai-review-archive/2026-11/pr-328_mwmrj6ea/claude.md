web/e2e/result.spec.ts:173 — major — 윗선 비교를 클릭 직후 스크롤 위치를 되돌리지 않고 잰다. 이 PR이 코드 열에 `lg:sticky lg:top-4`를 걸었으므로, 그리드 행의 윗선이 뷰포트 16px 위로 올라가 있으면 코드 상자는 y=16에 붙고 패널 section의 y는 음수가 되어 두 값이 갈라진다 — 실패 시나리오: 600px 높이에서 안내 카드 맨 아래(이미지 150px + 제목 + 문단 2개 아래)의 [AI 분석]/[AI 리뷰] 버튼은 화면 밖이라 Playwright가 클릭 전 그 버튼을 뷰포트 가운데로 스크롤한다(CDP scrollIntoViewIfNeeded = CenterIfNeeded). 그러면 행 윗선은 뷰포트 위로 밀려나고, 분석이 끝난 뒤 `code.boundingBox().y`는 16, `panel.boundingBox().y`는 음수가 되어 `toBeLessThanOrEqual(1)`이 깨진다. 재기 전에 `window.scrollTo(0, 0)`을 하거나 문서 좌표(offsetTop)로 비교해야 한다.

web/src/features/ai/HintSteps.tsx:18 — minor — Stepper는 원 안에 이미 `i + 1`을 글자로 그리는데(stepper.tsx:72) 라벨까지 `N단계`로 주어 같은 숫자가 두 번 들어간다. HintSteps.test.tsx:73이 `'22단계'`, `'33단계'`를 기대값으로 못 박아 이 중복을 계약으로 굳혔다 — 실패 시나리오: 낭독기 사용자가 힌트 단계 목록을 읽으면 "2 2단계, 현재 단계", "3 3단계"로 들린다(완료 단계만 아이콘이 aria-hidden이라 "1단계"). 번호 라벨을 쓸 거면 Stepper의 원 안 숫자를 aria-hidden으로 두거나, 라벨을 비울 수 있게 해야 한다.

web/src/components/ui/code-block.tsx:56 — minor — `headingLevel`을 주고 `title`·`language`를 안 주면 `copyable` 기본값 때문에 머리줄은 그려지고 빈 `<h2>`/`<h3>`가 남는다. 이전의 빈 `span`은 무해했지만 빈 heading은 접근성 결함(empty-heading)이다 — 실패 시나리오: `<CodeBlock code={src} headingLevel={2} />`처럼 쓰면 제목 목록에 이름 없는 h2가 생긴다. `headingLevel && heading`일 때만 heading 태그를 쓰도록 막아야 한다.

web/src/features/result/SubmissionResultPage.tsx:351 — minor — AI 패널이 있기만 하면(안내 카드만 떠 있는 상태 포함) 코드 열을 `max-h-[calc(100dvh-2rem)] overflow-y-auto`로 가두어, 제출한 코드를 읽는 화면(HIST-02)에서 긴 코드가 중첩 스크롤 상자에 잘린다. 래퍼에 tabIndex가 없어 키보드로는 안쪽 `pre`에 포커스를 두고 스크롤 체이닝에 기대야 한다 — 실패 시나리오: 150줄 C++ 정답 제출을 lg 화면에서 열면 AI 리뷰를 요청하지 않아 패널이 400px짜리 안내 카드뿐인데도 코드는 568px 상자 안에서만 스크롤된다. 고정(sticky)은 패널이 코드보다 길 때만 의미가 있으므로 최소한 `max-h`·`overflow-y-auto`는 재고하거나 코드 열이 패널보다 길면 풀어야 한다.

web/src/features/ai/AnalysisPanel.tsx:31 — minor — 배지(span)와 `ul` 사이에 프로그램적 연결이 없다. 이전에는 li마다 배지가 들어 있어 항목을 읽을 때 종류가 함께 들렸지만, 지금은 목록 탐색 모드에서 "목록, 2개 항목"만 들린다 — 실패 시나리오: 낭독기로 목록 단위(L 키)로 이동하면 [실행 결과] 목록과 [코드 분석] 목록이 구분 없이 두 개의 이름 없는 목록으로 들린다. 배지에 id를 주고 `ul`에 `aria-labelledby`를 걸면 section 없이도 목록 이름이 붙어 주석에 적은 "같은 이름 두 번 읽힘" 없이 해결된다.

판정: 수정 필요
