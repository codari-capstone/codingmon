검증을 마쳤다. 결과만 출력한다.

docs/feature-spec.md:134 — minor — 새 기능 ID ADM-17이 계약(contracts/openapi.yaml 2027행 `deleteProblem` summary "문제 삭제")과 서버 코드 어디에도 교차 참조되지 않음. 같은 표의 다른 행은 계약 summary에 ID가 붙어 있음(예: "공개 (ADM-06)", "회원 상세 (ADM-15)") — 실패 시나리오: 구현자가 ADM-17로 저장소를 검색하면 명세 행만 나오고 대응 API(`DELETE /api/admin/problems/{id}`)를 찾지 못해 이미 있는 엔드포인트를 중복 설계하거나 다른 ID로 참조함

판정: approve 가능
