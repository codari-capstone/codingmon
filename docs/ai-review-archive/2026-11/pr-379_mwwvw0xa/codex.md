The resize observer can cancel the intended admin tab animation during selection. The shared TabsList also regresses valid `asChild` usage and can show a stale selection when triggers are reordered or selection is cleared.

Full review comments:

- [P2] Preserve the admin pill slide when selection changes tab widths — web/src/components/SlidingPill.tsx:64-66
  Admin pill triggers switch from semibold to bold when selected. If that changes either trigger’s `offsetWidth`, the selection observer starts the slide, but this resize callback compares against the pre-selection widths and calls `jump(current)`, cancelling the animation on its first frame. Update the width baseline when placing a newly selected item so only subsequent layout changes snap the pill into place. The current E2E check can miss this because `transitionrun` can fire even for a cancelled transition.

- [P2] Preserve the single-child contract for TabsList asChild — web/src/components/ui/tabs.tsx:48-54
  `TabsList` still accepts and forwards Radix’s `asChild` prop. With `<TabsList asChild variant="pill">`, Radix now receives the indicator and the caller’s element as siblings, so its slot cannot clone a single list element and rendering fails. Keep the caller’s element as the sole slot child and put the indicator inside that element.

- [P3] Reposition the pill when tab children change — web/src/components/SlidingPill.tsx:79-79
  If a `TabsList` reorders keyed triggers without resizing them, the active trigger moves but the pill stays under its former position: the DOM change is a `childList` mutation, and no observed border box changes size. Newly inserted triggers also never join the resize observer. Observe changes to the row’s children, refresh the resize targets, and remeasure the active trigger even when its identity is unchanged.

- [P3] Hide the pill when no trigger is selected — web/src/components/SlidingPill.tsx:75-77
  If a controlled `Tabs` value changes from a matching trigger to an empty or unmatched value, Radix marks every trigger inactive. Here `next` becomes null, but the pill retains its previous width and transform, so the old tab still looks selected. Clear or hide the indicator in the no-match branch and restore it when a selection returns.