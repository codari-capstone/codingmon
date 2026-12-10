Language switching can display execution results for a different program without identifying the mismatch. Automated tests could not be run because frontend dependencies are not installed.

Review comment:

- [P2] Associate sample results with the language that was run — web/src/features/solve/SolvePage.tsx:172-177
  If a user runs Python and switches to C++, the same `sampleRun` state remains attached to the editor, including results arriving after the switch. Neither the headline nor the result table checks or displays `result.language`, so a Python success or traceback appears beneath unrelated C++ code. Hide/reset results when the execution language differs, or clearly label the retained result with its original language.