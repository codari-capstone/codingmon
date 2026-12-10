마무리 중입니다. 확인한 내용을 바탕으로 결과를 정리합니다.

web/src/components/ui/button.tsx:36 — minor — cva가 variant 클래스 뒤에 size 클래스를 붙이고 cn(tailwind-merge)이 뒤쪽 `px-6`를 남기므로 link variant의 `px-0.5`가 버려진다(`h-auto`도 `h-control-md`와 같은 충돌이며 `control-md`는 tailwind-merge의 spacing 스케일에 없어 캐스케이드에 맡겨진다) — 실패 시나리오: `<Button variant="link">`를 쓰면 글자 링크가 아니라 좌우 24px 패딩이 붙은 알약 크기로 그려진다
web/src/components/ui/button.tsx:9 — minor — `transition-[background-color,box-shadow,transform,color]`에 `transform`만 있는데 Tailwind v4의 `-translate-y-px`·`scale-[.97]`은 `translate`·`scale` 속성을 쓰므로 hover 들림과 active 눌림이 150ms 전환 없이 즉시 점프한다 — 실패 시나리오: primary 버튼에 마우스를 올리면 그림자는 부드럽게 생기지만 1px 들림은 순간 이동한다
web/src/components/ui/button.tsx:83 — minor — asChild 분기에서 구조분해한 `type`·`disabled`·`loading`을 Slot에 넘기지 않아 조용히 사라진다(변경 전에는 spread로 자식에 전달됐다) — 실패 시나리오: `<Button asChild disabled><Link …/></Button>`처럼 쓰면 타입 오류 없이 disabled 속성이 DOM에서 빠져 링크가 그대로 눌린다
web/src/components/ui/button.tsx:9 — minor — `disabled:bg-muted disabled:text-disabled-foreground`는 라이트 #a6abbf/#f4f6fb ≈ 2.1:1, 다크 ≈ 2.3:1이고 index.css는 disabled-foreground를 "읽어야 하는 글자에 쓰지 않는다"고 적는데, SubmissionResultPage.tsx:184의 "(준비 중)"과 EmailCodeStep의 "(N초)" 카운트다운은 꺼진 버튼의 글자가 곧 이유다 — 실패 시나리오: 저시력 사용자가 재발송 대기 초를 읽지 못해 왜 눌리지 않는지 알 수 없다
web/src/components/ui/input.tsx:51 — minor — Field가 `${htmlFor}-error`·`-hint` id를 만들지만 자식 입력칸에 `aria-describedby`·`aria-invalid`를 잇지 않는다(테스트도 소비자가 aria-invalid를 직접 넘긴다) — 실패 시나리오: 오류가 난 칸으로 다시 포커스하면 스크린 리더가 라벨만 읽고 오류 문구·도움말을 읽지 않는다
web/src/components/ui/input.tsx:29 — minor — 새 `Field`(htmlFor, 도움말 아래)와 기존 `features/admin/Field.tsx`(id, 도움말 위)가 같은 이름으로 공존해 입력류 부품이 둘로 갈린다 — 실패 시나리오: 관리자 폼과 일반 폼의 라벨·도움말 간격과 위치가 화면마다 달라지고 한쪽만 고쳐지는 회귀가 반복된다
판정: approve 가능
