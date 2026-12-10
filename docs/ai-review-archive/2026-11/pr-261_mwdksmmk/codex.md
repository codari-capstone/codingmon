Requested code highlights can be silently ignored, and informational state markers disappear in forced-colors mode. Tests could not be run because Vitest is not installed in the checkout.

Full review comments:

- [P2] Apply highlights independently of line-number visibility — web/src/components/ui/code-block.tsx:77-78
  When a caller supplies `highlight={[2]}` but omits `lineNumbers` or sets it to false, the component renders the raw string and silently ignores all requested highlights. These are separate optional props, with no documented dependency. Render per-line wrappers when highlighting is requested, and condition only the number gutter on `lineNumbers`.

- [P2] Preserve informational markers in forced-colors mode — web/src/components/ui/stepper.tsx:62-64
  In Windows High Contrast (`forced-colors: active`), browsers suppress box shadows and replace foreground/background colors, leaving the current step visually indistinguishable from future steps. `aria-current` does not supply a visual fallback. `CodeBlock`'s highlighted lines use the same background-plus-shadow mechanism and also lose their annotation. Add a forced-colors-safe border, outline, or other non-color indicator for these states.