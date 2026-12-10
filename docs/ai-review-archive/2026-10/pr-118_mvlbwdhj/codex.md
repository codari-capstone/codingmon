The solve screen fails to render tabular Markdown and drops valid URL-only source attribution. Tests could not be run because frontend dependencies are not installed.

Full review comments:

- [P2] Enable table parsing in the Markdown renderer — web/src/components/Markdown.tsx:51-53
  When a statement contains a Markdown pipe table, the default CommonMark parser plus `remarkMath` renders literal pipes as paragraph text rather than a table. Consequently, the table styles above never apply, despite tables being explicitly listed as supported content. Add a table parser such as `remark-gfm` and a rendering test so tabular problem definitions retain their structure.

- [P2] Preserve source links when the source name is absent — web/src/features/solve/Statement.tsx:10-14
  When `sourceName` is null but `sourceUrl` is populated, this guard hides the entire source row and discards the available attribution link. This is a valid response because `ProblemDetailView` makes the fields independently nullable. Render the row when either value exists, using the URL as the link label when no name is available.