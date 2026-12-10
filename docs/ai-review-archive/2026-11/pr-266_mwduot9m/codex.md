The badge replacement introduces a mobile layout regression for valid long tag names. Tests could not be run because web dependencies are not installed in this read-only environment.

Review comment:

- [P2] Keep long tag badges within the mobile viewport — web/src/features/solve/SolvePage.tsx:48-50
  For problems with long tag names, replacing the wrapping spans with `Badge` introduces horizontal overflow: `Badge` applies `whitespace-nowrap`, and the surrounding `flex-wrap` only wraps between badges. The tag-creation API permits names up to 100 characters, so a valid Korean or multiword name can exceed a mobile viewport. Allow these badges to wrap with automatic height, or constrain their width while preserving access to the full label.