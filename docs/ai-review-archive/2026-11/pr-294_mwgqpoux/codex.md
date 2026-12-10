The celebrator disables itself during Strict Mode effect replay, breaking badge notifications in the development app. Targeted tests could not run because Vitest is not installed.

Review comment:

- [P2] Restore the liveness flag during effect setup — web/src/features/badges/BadgeCelebrator.tsx:70-76
  In `npm run dev` and `dev:mock`, `main.tsx` wraps the app in `StrictMode`, which runs effect setup → cleanup → setup on mount. This cleanup sets `alive.current` to false, but setup never restores it. Consequently, every subsequent badge response is discarded and badge celebrations never appear during that authenticated session. Set the flag to true during setup and add a StrictMode-wrapped regression test; the current test harness omits StrictMode.