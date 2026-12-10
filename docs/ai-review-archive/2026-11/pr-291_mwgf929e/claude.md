web/src/features/admin/PublishTab.tsx:176 — minor — `flex-[1_1_auto]`는 Tailwind 내장 `flex-auto`(= `flex: 1 1 auto`)와 동일한 값이며, 같은 저장소 `web/src/app/AppHeader.tsx:76`이 같은 이유로 이미 `flex-auto`를 쓰고 있어 임의값 표기는 불필요하고 일관성을 깨뜨림 — 실패 시나리오: 동작상 실패는 없음. 다음 사람이 두 표기가 다른 의도인지 확인하려 양쪽 주석을 대조해야 하고, 내장 유틸리티를 검색(`flex-auto`)해도 이 지점은 잡히지 않아 같은 패턴을 한 번에 정리하기 어려움

판정: approve 가능
