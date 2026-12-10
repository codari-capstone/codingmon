The new deletion specification matches the existing API contract and changes no runtime behavior. The stale feature count is non-blocking.

Review comment:

- [P3] Update the feature map to count 17 admin features — docs/feature-spec.md:134-134
  Adding `ADM-17` brings the admin table to 17 entries, but the feature map on line 14 still says `관리자 화면에 16개`. Update that count to 17 so the overview agrees with the table.