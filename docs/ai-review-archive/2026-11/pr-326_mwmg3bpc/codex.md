The hardcoded Open Graph URL introduces a deep-link sharing regression. Static asset and JSON checks passed, but Vitest and Playwright could not run because dependencies are not installed.

Review comment:

- [P2] Preserve deep-link destinations in Open Graph metadata — web/index.html:19-19
  Sharing `/problems`, `/signup`, or another deep link returns this same HTML through the nginx SPA fallback, declaring the homepage as its canonical Open Graph URL. Consumers that honor `og:url`, such as Facebook, can consequently turn those shares into homepage links, losing the intended destination. The client-side canonical cannot correct this for non-JavaScript crawlers. Omit `og:url` from the shared shell or generate it for the requested URL.