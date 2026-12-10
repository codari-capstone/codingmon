확인은 끝났고, 발견 사항을 정리한다.

web/src/components/SlidingPill.tsx:66 — minor — 지금 칸이 바뀌는 커밋에서 칸 폭도 함께 바뀌면(tabs.tsx:74의 pill 변형은 지금 탭만 `font-bold`, 나머지는 `font-semibold`) MutationObserver가 `place(next)`로 미끄러짐을 시작한 같은 프레임에 ResizeObserver가 `widthsOf()` 변화를 보고 `jump(current)`로 `transition: none`을 걸어 진행 중인 transition을 끊는다. transitionrun은 취소 전에 이미 큐에 들어가므로 e2e의 `slid` 검사로는 잡히지 않는다 — 실패 시나리오: 관리자 회원 탭에서 [전체 12]→[정지 3]을 누를 때 bold/semibold 폭 차이가 반올림 후 1px 이상이면 알약이 미끄러지지 않고 바로 뛰어가며, motion.spec.ts의 '관리자 pill 탭' 테스트는 그대로 통과한다
web/src/features/pricing/CycleToggle.tsx:31 — minor — 고른 칸의 흰 면이 버튼에서 알약으로 옮겨가면서 버튼의 `disabled:opacity-60`을 더 이상 받지 않는다. 변경 전에는 `bg-card shadow-card`가 버튼에 있어 비활성 때 면과 글자가 함께 흐려졌다 — 실패 시나리오: CheckoutPage.tsx:246의 `disabled={paying}`로 결제 중이 되면 글자만 60%로 흐려지고 흰 알약과 그림자는 그대로 선명해 눌리는 것처럼 보인다

판정: approve 가능
