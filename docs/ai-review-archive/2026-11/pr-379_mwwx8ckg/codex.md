The shared pill can highlight the wrong tab after triggers are reordered or selection is cleared. Asynchronous count updates can also cut a slide short, and the billing-cycle labels do not fully respect reduced motion.

Full review comments:

- [P2] Reposition the pill when tab triggers are reordered — web/src/components/SlidingPill.tsx:82-82
  If a `TabsList` reorders keyed triggers while keeping the same tab selected, the trigger moves but the pill stays at its old offset, highlighting a different tab. The mutation observer ignores child-list changes, and moving an element without resizing it does not notify the resize observer. Reconcile the pill position and the set of observed triggers when the row’s children change.

- [P2] Clear the pill when no tab is selected — web/src/components/SlidingPill.tsx:75-77
  When a controlled `Tabs` value changes from a matching trigger to one with no match, `next` becomes null. This branch leaves the previous width and transform in place, so a tab still looks selected even though every trigger has `aria-selected="false"`. Hide or collapse the pill when there is no active item, then restore it on the next selection.

- [P3] Keep the slide running when an unrelated tab resizes — web/src/components/SlidingPill.tsx:63-66
  `AdminReportsPage` loads each tab’s count independently. If a count arrives for a tab to the right of the selected one during a slide, that tab’s width changes but the pill’s destination does not. Calling `jump(current)` still cancels the transition and snaps the pill into place. Compare the selected item’s target offset and width with the last target before interrupting the slide.

- [P3] Honor reduced motion on the billing-cycle labels — web/src/features/pricing/CycleToggle.tsx:45-45
  With reduced motion enabled, the pill now switches immediately but both billing-cycle labels still fade between colors because the new `transition-colors` has no reduced-motion override. Add `motion-reduce:transition-none` to the buttons, as `TabsTrigger` does, so the whole control respects the app and device settings.