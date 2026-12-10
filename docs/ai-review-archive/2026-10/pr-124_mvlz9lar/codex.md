The workspace can carry drafts between problems and lose its editor when supported languages change. Reset confirmation also loses keyboard focus, and both beginner guides contain incorrect input-reading sequences.

Full review comments:

- [P2] Reset workspace state when the problem ID changes — web/src/features/solve/SolvePage.tsx:210-210
  When navigating directly between cached problem routes, such as jumping to an earlier problem through browser history, React reuses this unkeyed `Workspace`. Its `codeByLanguage` still contains the previous problem's draft and takes precedence over the destination's saved code. The next edit then overwrites the destination's storage entry with that unrelated draft. Key the workspace by problem ID or otherwise reset its problem-specific state.

- [P2] Fall back when the selected language is no longer supported — web/src/features/solve/SolvePage.tsx:68-69
  If a newly published problem version removes the selected language, a background refetch can update `problem.languages` while `chosen` retains the removed language. `current` then becomes undefined, hiding both the editor and the language picker, so the user cannot select a supported language without reloading. Validate `chosen` against the current language list and fall back to an available language.

- [P2] Preserve the dialog trigger through reset confirmation — web/src/features/solve/StarterCodeButton.tsx:40-45
  Confirming a reset makes `drafted` false, so this branch replaces the entire alert dialog, including its trigger, with a new button. Radix can no longer restore focus to the original trigger, leaving keyboard users without a focused control after confirmation. Keep the trigger mounted across this transition or explicitly focus the replacement button.

- [P2] Avoid mixing text and binary reads in the Python example — web/src/constants/beginnerGuide.ts:28-31
  The preceding `sys.stdin.readline()` calls can read ahead into the text wrapper's decoded buffer. Switching to `sys.stdin.buffer.read()` bypasses that buffered content: with input `header\n1 2\n3 4\n`, `data` becomes empty instead of containing the remaining numbers. Use one input layer consistently, or present bulk reading as a separate alternative rather than a continuation of this program.

- [P2] Consume the pending newline before demonstrating getline — web/src/constants/beginnerGuide.ts:68-71
  For ordinary input such as `1 2\nhello\n`, the preceding formatted extraction leaves the newline pending, so this `getline` returns an empty string instead of reading `hello`. Since this is the beginner-facing line-reading example, discard the remainder of the numeric line first or show `getline` separately from the formatted-extraction example.