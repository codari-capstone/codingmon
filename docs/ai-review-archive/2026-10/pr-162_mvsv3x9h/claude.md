web/nginx.conf:28 — minor — ZIP 주소도 24m을 받지만 API 상한은 11MiB(MAX_TEST_CASE_ZIP_BODY_BYTES, multipart max-request-size 11MB)라 nginx가 기본 proxy_request_buffering으로 본문 전체를 임시파일에 받은 뒤에야 API가 Content-Length로 413을 돌려준다. `/zip`만 location을 나눠 12m 정도로 두면 불필요한 수신·디스크 쓰기를 피할 수 있다 — 실패 시나리오: 파일 크기 검사를 우회한 클라이언트가 20MiB ZIP을 POST하면 nginx가 20MiB를 전부 받아 디스크에 쓴 후 API 필터가 413을 반환하며, 1m 상한이던 때보다 13MiB 가량 쓸모없는 전송·I/O가 늘어난다(화면 측 사전 검사가 있어 정상 사용자에겐 영향 없음).

판정: approve 가능
