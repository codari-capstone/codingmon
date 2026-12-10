Opening a tooltip can leave keyboard focus on the wrong element, and a hint request that fails during a responsive layout change still loses its error feedback. The new pointer-focus test also misses transient opening on press.

Full review comments:

- [P2] Focus the tooltip trigger on opening clicks too — web/src/components/ui/tooltip.tsx:78-80
  Safari button taps and click-only assistive technology activations do not necessarily focus the trigger. The opening branch now shows the tooltip without moving focus, so its `aria-describedby` is attached to an unfocused button and subsequent keyboard focus changes cannot dismiss it via the trigger's blur handler. Restore the explicit focus transfer when opening, and cover it with a click-only activation starting from another focused element.

- [P2] Preserve hint reveal errors across breakpoint changes — web/src/features/ai/HintSteps.tsx:47-50
  If a reveal is pending when the layout crosses 64rem, the new `HintSteps` instance sees the cached pending count but has a fresh `reveal` observer. If the request then returns 500, the button becomes enabled again while `reveal.isError` stays false: no hint appears and the user gets no explanation. Keep the mutation observer above the responsive branch, or read the error from the same keyed mutation as the pending state. The resize test currently covers only success.

- [P3] Check for premature tooltip opening before moving the pointer — web/e2e/tooltip.spec.ts:65-69
  The pointer-focus test moves the mouse off the trigger before checking that the tooltip is absent. Radix can dismiss an open tooltip when the pointer leaves, so the test can pass even if pressing the button briefly opened it. Assert that the button is focused and the tooltip is absent while the mouse is still down; keep the final assertion to cover release outside separately.