The publish checklist introduces a narrow-screen readability regression. Tests could not be run because dependencies are not installed.

Review comment:

- [P2] Wrap condition actions before their descriptions collapse — web/src/features/admin/PublishTab.tsx:172-175
  At a 320px viewport, the surrounding padding leaves about 190px inside each condition row. The zero basis from `flex-1` allows the “기본 정보 탭으로” button to remain beside the SOURCE description, leaving roughly one Korean character per line after the icon and gap. This turns the explanation into a tall, difficult-to-read column; previously, the button wrapped below it. Use a content-based flex basis or stack the description and action on narrow screens.