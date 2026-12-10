# AI 코드 리뷰 기록

Dec 11, 2026

`codingmon` PR을 Claude와 Codex 두 리뷰어로 검토하던 dual-review 서비스(codari-cr)의 리뷰 기록입니다. 서비스를 2026-12-11에 내리면서, 서버에만 있던 기록을 여기로 옮겼습니다.

## 숫자로 보면

| 항목 | 값 |
| --- | --- |
| 기간 (KST) | 2026-10-08 ~ 2026-11-30 |
| 리뷰 | 540건 (10월 155, 11월 385) |
| 대상 PR | 182개 |
| 남긴 코멘트 | 1,445개 (minor 1,338 · major 106 · critical 1) |
| 걸러낸 지적 | 970개 |

리뷰가 어떻게 끝났는지:

| 상태 | 건수 | 뜻 |
| --- | --- | --- |
| `submitted` | 440 | PR에 리뷰로 올림 |
| `discarded` | 47 | 초안을 보고 올리지 않음 |
| `draft` | 29 | 초안까지만 만듦 |
| `failed` | 24 | 리뷰어나 통합 단계가 결과 없이 끝남 |

판정은 승인(`approve`) 444건, 수정 요청(`changes_requested`) 72건입니다. 실패한 24건은 판정이 없습니다.

코멘트와 걸러낸 지적을 누가 냈는지:

| 낸 쪽 | 남긴 코멘트 | 걸러낸 지적 |
| --- | --- | --- |
| Claude만 | 842 | 633 |
| Codex만 | 357 | 279 |
| 둘 다 | 246 | 58 |

리뷰어 조합은 `fable + gpt-6-astra` 402건, `fable + gpt-6.2-astra` 110건, `opus + gpt-6-astra` 28건입니다.

## 폴더 구조

```
ai-review-archive/
├── README.md
├── index.csv                  리뷰 1건이 한 줄
├── 2026-10/
└── 2026-11/
    └── pr-395_mx1yt2pz/       pr-<PR 번호>_<리뷰 id 앞 8자>
        ├── review.json        PR 정보, 리뷰어, 판정, 본문, 코멘트, 걸러낸 지적
        ├── claude.md          Claude가 낸 원본 리뷰
        └── codex.md           Codex가 낸 원본 리뷰
```

월 폴더는 리뷰를 시작한 시각(KST)으로 나눴습니다. 같은 PR을 여러 번 리뷰했으면 폴더도 여러 개입니다. 리뷰어가 결과 없이 끝난 건에는 `claude.md`나 `codex.md`가 없습니다.

`index.csv`의 열:

| 열 | 내용 |
| --- | --- |
| `created_kst` | 리뷰 시작 시각 (KST) |
| `pr`, `title`, `author` | 대상 PR |
| `status`, `verdict` | 위 표의 상태와 판정 |
| `claude`, `codex` | 쓴 모델 |
| `comments`, `excluded` | 남긴 코멘트 수, 걸러낸 지적 수 |
| `review_url` | PR에 올린 리뷰 주소 (올린 건만) |
| `folder` | 이 폴더 안의 경로 |

## 옮기면서 뺀 것

- 실행 로그, 리뷰할 때 받아 둔 코드 사본과 diff (코드는 git 기록에 있음)
- 서비스 계정, 세션 비밀값, Claude·Codex 로그인 정보
- 리뷰를 요청하거나 올린 팀원의 이름 (`createdBy`, `submitted.by`)
- 리뷰어 오류 메시지는 첫 줄만 남김

리뷰 본문의 파일 경로는 서버 작업 폴더 경로를 떼고 저장소 기준 경로(`web/src/...`)로 바꿨습니다.
