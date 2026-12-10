The landing page introduces narrow-screen overflow and does not consistently hide failed problem previews. Tests could not be run because frontend dependencies are not installed.

Full review comments:

- [P2] Constrain the feature grid on narrow screens — web/src/features/landing/LandingPage.tsx:106-106
  Below `lg`, this grid uses an implicit `auto` column. At a 320px viewport, the unwrapped code sample plus card and mock padding has a minimum content width greater than the section’s available 272px. The column expands to accommodate it, causing page-level horizontal overflow instead of scrolling within the code sample. Use a shrinkable single-column track, such as `grid-cols-1`, and verify the landing page at mobile widths.

- [P2] Hide the preview when a cached query refetch fails — web/src/features/landing/LandingPage.tsx:492-494
  If this shared query already contains data—for example, after visiting `/problems`—TanStack Query retains that data when a subsequent refetch fails. Checking only `problems.length` therefore leaves the preview visible after an error, contrary to [LAND-03](docs/feature-spec.md#L234). Check the query’s error state before rendering, and cover the failure case with a populated cache rather than only an initially empty one.