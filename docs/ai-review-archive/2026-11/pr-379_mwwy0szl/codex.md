The shared pill handles the fixed horizontal controls, but it regresses selection feedback for valid uses of `TabsList`: changing trigger order, clearing a controlled selection, and arranging triggers vertically can all leave the highlight inconsistent with the selected tab.

Full review comments:

- [P2] Reposition the pill when tab triggers are inserted or reordered — web/src/components/SlidingPill.tsx:82-82
  If a `TabsList` inserts a trigger before the selected tab, or reorders keyed triggers, the selected element can move without changing any observed attribute or width. The pill then stays over the old position, and newly added triggers are never registered with the resize observer. Observe child-list changes, refresh the observed triggers, and remeasure the selected item even when its identity is unchanged.

- [P2] Hide the pill when the controlled tab selection is cleared — web/src/components/SlidingPill.tsx:75-77
  When a controlled `Tabs` changes from a selected value to one with no matching trigger, `next` becomes `null`. This branch leaves the pill's previous width and transform intact, so a tab still looks selected even though every trigger has `aria-selected="false"`. Hide the pill when there is no match and restore it when a trigger becomes active again.

- [P2] Preserve the selected indicator in vertical pill tab lists — web/src/components/SlidingPill.tsx:38-41
  With `Tabs orientation="vertical"` and a `TabsList` styled with `flex-col`, the triggers share an `offsetLeft`. The pill only translates horizontally, and `inset-y-1` stretches it across the entire list height instead of highlighting the selected row. The previous per-trigger background worked in this layout. Measure the active trigger's vertical position and height, or retain the per-trigger background for vertical lists.