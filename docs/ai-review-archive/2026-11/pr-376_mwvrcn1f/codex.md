The patch overwrites two dated legal documents without preserving their prior editions. It also leaves the old public tagline in browser and sharing metadata, and the filter disclosure can disagree with both the restored URL and the actual layout.

Full review comments:

- [P1] Publish new versions of the terms and privacy policy — web/src/features/legal/TermsPage.tsx:107-108
  Removing the under-14 signup restriction and the promise to delete a child’s data changes both policies, but both pages still display `2026.11.21` as their only edition. After deployment, members cannot retrieve the wording they originally accepted, and the revised wording appears to have applied since November 21. Preserve both previous editions at dated routes and add new effective dates to `LEGAL_VERSIONS`, as required by the [policy revision procedure](docs/feature-spec.md#L280).

- [P2] Use the new tagline in the page title and share previews — web/src/features/landing/LandingPage.tsx:342-342
  The landing page now says `코딩 멘토`, but its browser tab still says `코딩 연습장` via `PageHead.tsx`. Sharing the URL also shows the old wording in both the Open Graph title and the image itself. Update the defaults in `PageHead.tsx`, the static metadata and structured data in `web/index.html`, `web/public/og.png`, and the name in `site.webmanifest` so these surfaces match the hero.

- [P2] Reveal restored filters on mobile history navigation — web/src/features/problems/ProblemListPage.tsx:71-73
  React Router keeps this component mounted when only the query string changes, so the `useState` initializer does not run on Back or Forward. On mobile, open `/problems?tag=dp`, reset the filters, close the empty panel, then press Back: the tag narrows the results again, but its checkbox stays hidden. Recompute the disclosure default when navigation restores a different filter selection, while preserving a manual collapse for an unchanged selection.

- [P3] Base the filter breakpoint on the list container’s width — web/src/features/problems/ProblemListPage.tsx:198-198
  The flex row wraps according to its available width, but the toggle disappears according to viewport width. At a 870px viewport with a 17px vertical scrollbar and 48px of page padding, the row has only 805px of the 816px it needs. The filters therefore stack above the table with no button to collapse them. Use the same container-width condition for the layout and the disclosure.