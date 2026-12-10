The new title heading introduces a responsive-layout regression for valid long titles. Tests could not run because dependencies are not installed (`vitest` was unavailable).

Review comment:

- [P2] Allow long problem titles to wrap within the heading — web/src/features/admin/AdminProblemFormPage.tsx:251-253
  On narrow screens, a valid title containing a long unbroken token, such as `LongestSubstringWithoutRepeatingCharacters`, overflows the page. The heading is a flex item with the default minimum width, and `page-title` only sets typography; the parent's `flex-wrap` does not break text. Unlike the previous fixed heading, this now displays titles of up to 200 characters. Add a wrapping constraint such as `min-w-0 [overflow-wrap:anywhere]` to prevent document-level horizontal scrolling.