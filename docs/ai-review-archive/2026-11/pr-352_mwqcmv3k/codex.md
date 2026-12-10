The unconditional `noindex` turns a temporary rendering failure into an indexing directive for an otherwise public URL. The remaining changes appear consistent with their intended behavior.

Review comment:

- [P2] Preserve public-route indexing on transient chunk failures — web/src/app/RouteErrorBoundary.tsx:32-32
  If a crawler opens `/pricing` during a deployment and its lazy chunk fails to load, nginx still serves the page with HTTP 200 and this boundary adds `noindex`. That directive applies to the `/pricing` URL, not just the error screen, so the page can disappear from search until it is crawled successfully again. Keep `noindex` for routes already marked non-indexable or for permanent errors, but omit it for retryable failures on public routes.