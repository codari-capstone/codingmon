Saved scroll positions can be lost because restoration occurs before asynchronously fetched page content renders. Tests could not be run because the web dependencies are not installed.

Review comment:

- [P2] Wait for page data before restoring saved scroll positions — web/src/app/ScrollRoot.tsx:12-12
  When reloading a scrolled solve page, or returning after its query cache has been collected, restoration runs while `RequireAuth` or `SolvePage` still displays a short loading skeleton. These pages fetch through `useQuery`, so React Router considers navigation complete before their content arrives. The saved offset is consequently clamped, often to zero, and restoration is not retried after loading. `ScrollRestoration` also disables native restoration. Coordinate restoration with data readiness, or preload the required data through route loaders, so these navigations preserve the previous position.