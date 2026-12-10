CodeBlock loses its line highlighting when long code is scrolled horizontally. Automated tests could not be run because frontend dependencies are not installed.

Review comment:

- [P2] Extend line highlights across the scrollable code width — web/src/components/ui/code-block.tsx:90-93
  When a highlighted line exceeds the viewport width, this block span remains viewport-wide while its text overflows horizontally. Scrolling far enough right therefore moves both the highlight background and left marker off-screen, leaving the highlighted code indistinguishable from other lines. Size a shared code container to the longest line, with a minimum width filling the viewport, so the highlight covers the full scrollable row.