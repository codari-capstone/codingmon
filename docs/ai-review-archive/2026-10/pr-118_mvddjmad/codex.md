The new solve view mishandles Markdown tables, wide equations, and valid URL-only source attribution. Automated tests could not be run because web dependencies are not installed.

Full review comments:

- [P2] Enable parsing for Markdown tables — web/src/components/Markdown.tsx:51-53
  When a statement or constraint contains a pipe table, this configuration renders it as paragraph text rather than a table. `react-markdown` uses CommonMark by default, and `remarkMath` does not enable table syntax, so the table styles above never apply. Add a table-capable extension such as `remark-gfm` and a rendering test.

- [P2] Contain wide display equations within the statement pane — web/src/components/Markdown.tsx:30-30
  For a display equation wider than its pane, `overflow-wrap:anywhere` cannot prevent overflow: KaTeX renders display math in non-wrapping boxes, outside the `<pre>` elements that receive horizontal scrolling here. Long equations can therefore create horizontal page overflow on mobile or overlap the adjacent desktop pane. Add bounded horizontal scrolling to display-math containers and test a long equation at a narrow viewport.

- [P2] Preserve source links when the source name is absent — web/src/features/solve/Statement.tsx:28-31
  For a response with `sourceName: null` and a non-null `sourceUrl`, this condition hides the entire source row. These fields are independently nullable in the [contract](contracts/openapi.yaml#L665-L668), and the backend returns them independently, so this valid response loses its only source attribution. Render the row when either value exists, using the URL as fallback link text.