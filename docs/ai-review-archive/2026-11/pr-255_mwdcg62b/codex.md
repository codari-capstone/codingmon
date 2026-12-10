The shared-control changes regress narrow-screen authentication usability and read-only admin content readability. Automated tests could not be run because frontend dependencies are not installed.

Full review comments:

- [P2] Adapt inline authentication rows to the larger controls — web/src/components/ui/button.tsx:40-40
  At a 320px viewport, the signup and password-reset cards leave about 222px for `EmailCodeStep`'s input/button row. The increased button padding and font size, combined with the input's new 18px horizontal padding, leave roughly 30px for displaying the email address—and less during the resend countdown. Users can see only a few characters while reviewing or correcting their address. Stack these controls on narrow screens or migrate these callers to compact sizing.

- [P2] Preserve readable text in read-only admin fields — web/src/components/ui/input.tsx:12-12
  `AdminProblemFormPage` implements historical-version viewing with a disabled fieldset, so `disabled:text-disabled-foreground` now dims essential content such as titles, limits, descriptions, and starter code. Against the new disabled background, the text contrast is only approximately 2.1:1 in light mode and 2.34:1 in dark mode. Preserve a readable color for these read-only consumers, rather than treating their contents as inactive labels, and cover this state in the contrast tests.