import type { LearningReport, LearningReportListItem } from '@/api/types'
import codingmonFace from '@/assets/brand/codingmon_face.png'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { failureText } from '@/features/ai/failureText'
import { problemMessage } from '@/features/auth/problemCode'

/** [리포트 만들기]·[다시 시도]가 같이 쓰는 요청 (useRequestLearningReport). */
export interface ReportRequest {
  mutate: () => void
  isPending: boolean
  isError: boolean
  isSuccess: boolean
  error: unknown
  data?: LearningReport
  /** 마지막으로 누른 시각(ms). 누르지 않았으면 0 */
  submittedAt: number
}

const MADE_AT = new Intl.DateTimeFormat('ko-KR', {
  // 선택 상자에 여러 해의 리포트가 함께 놓인다 (REP-07)
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

/** 모델 문장. 띄어쓰기 없는 긴 식·주소가 오면 줄을 바꿀 곳이 없어 카드 밖으로 넘친다(#311 리뷰) */
export const AI_TEXT = 'break-keep whitespace-pre-line [overflow-wrap:anywhere]'

/** 요청이 실패한 이유. 리포트의 FAILED가 아니라 요청 자체(네트워크·409 등)의 실패다. */
export function RequestError({ request }: { request: ReportRequest }) {
  if (!request.isError) return null
  return (
    <p role="alert" className="text-destructive-text text-sm">
      {problemMessage(request.error)}
    </p>
  )
}

/** 끝나지 않은 리포트는 선택 상자의 글자 뒤에 상태를 붙인다. 가장 최근 리포트만 그럴 수 있다(계약) */
const UNFINISHED: Record<LearningReport['status'], string> = {
  PENDING: ' · 만드는 중',
  FAILED: ' · 만들지 못함',
  COMPLETED: '',
}

/**
 * 리포트 날짜 선택 상자(REP-07)와 하루 1회 안내 (REP-05). 항목의 글자는 만들기 시작한 시각(`generatedAt`)이다(계약).
 * 하루는 UTC 날짜라 한국 시각 오전 9시에 바뀐다. 오늘 것이 아니면 새로 만들 수 있다고 알린다(계약).
 * 그 안내는 고른 날짜가 아니라 가장 최근 리포트(`report`)로 판단한다 — 지난 리포트를 골랐다고 뜨면 안 된다.
 */
export function ReportMeta({
  report,
  options,
  picked,
  onPick,
  pickFailed,
  listFailed,
  onRetryList,
  request,
  today,
}: {
  /** 가장 최근 리포트. 선택 상자에서 무엇을 골랐는지와 상관없다 */
  report: LearningReport
  /** 선택 상자의 항목. 늦은 날짜부터 */
  options: LearningReportListItem[]
  /** 지금 보는 리포트의 `reportDate` */
  picked: string
  onPick: (reportDate: string) => void
  /** 고른 지난 리포트를 받지 못했다. 화면은 가장 최근 리포트로 돌아가 있다 */
  pickFailed: boolean
  /** 날짜 목록을 받지 못했다. 선택 상자에는 가장 최근 리포트만 있다 */
  listFailed: boolean
  onRetryList: () => void
  request: ReportRequest
  /** 오늘(UTC 날짜). useUtcToday가 날짜가 바뀌면 다시 그린다 */
  today: string
}) {
  const stale = report.reportDate !== today
  // '오늘'은 브라우저 시계다. 서버 시계가 늦으면 눌러도 같은 날짜의 리포트가 돌아온다(계약: 오늘 것이 있으면 그것).
  // 아무 반응 없는 버튼으로 두지 않고 알린다 — 시계 차이만큼 지나 다시 누르면 만들어진다(#311 리뷰)
  // 오늘 누른 것만 본다. 어제 받은 오늘 리포트가 새날에 '같은 날짜가 돌아왔다'로 읽히지 않게 한다(#311 리뷰)
  const pressedToday =
    request.submittedAt > 0 && new Date(request.submittedAt).toISOString().slice(0, 10) === today
  const serverNotYet =
    stale && pressedToday && request.isSuccess && request.data?.reportDate === report.reportDate
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <label htmlFor="report-date" className="text-foreground text-[15px] font-semibold">
            리포트 날짜
          </label>
          <Select
            id="report-date"
            className="w-[300px] max-w-full"
            value={picked}
            onChange={(event) => onPick(event.target.value)}
          >
            {options.map((option) => (
              <option key={option.reportDate} value={option.reportDate}>
                {MADE_AT.format(new Date(option.generatedAt))}
                {UNFINISHED[option.status]}
              </option>
            ))}
          </Select>
          <p className="text-muted-foreground text-sm">
            하루 한 번(오전 9시에 바뀌어요) 새로 만들 수 있어요
          </p>
        </div>
        {stale ? (
          <div className="flex items-center gap-3">
            <span className="text-foreground text-sm font-semibold">
              오늘 리포트를 새로 만들 수 있어요
            </span>
            <Button size="sm" loading={request.isPending} onClick={() => request.mutate()}>
              리포트 만들기
            </Button>
          </div>
        ) : null}
      </div>
      {/* 알리지 않으면 지난 리포트가 원래 없는 것으로 읽힌다(#395 리뷰) */}
      {listFailed ? (
        <p
          role="alert"
          className="text-destructive-text flex flex-wrap items-center gap-x-2 text-sm"
        >
          지난 리포트 목록을 불러오지 못했어요.
          <Button variant="link" size="none" onClick={onRetryList}>
            다시 시도
          </Button>
        </p>
      ) : null}
      {pickFailed ? (
        <p role="alert" className="text-destructive-text text-sm">
          고른 리포트를 불러오지 못했어요. 잠시 후 다시 골라 주세요.
        </p>
      ) : null}
      {stale ? <RequestError request={request} /> : null}
      {serverNotYet ? (
        <p role="status" className="text-muted-foreground text-sm">
          서버 시각으로는 아직 하루가 지나지 않았어요. 잠시 후 다시 눌러 주세요.
        </p>
      ) : null}
    </div>
  )
}

/**
 * AI 분석 문장 (REP-03). 수치·개념은 서버가 계산한 저장본이고 AI는 문장만 쓴다(계약).
 * 문장은 `COMPLETED`일 때만 있고, 서버가 수치를 대조해 지운 글은 null이다 — 빼고 보여 준다.
 * 모델이 쓴 글이라 Markdown·HTML로 그리지 않고 글자 그대로 둔다(계약).
 */
export function AiAnalysis({
  report,
  request,
  today,
}: {
  report: LearningReport
  request: ReportRequest
  today: string
}) {
  // 요청 중인지는 보지 않는다. 누른 버튼이 기다림을 보이고, 응답이 PENDING이면 그때 바뀐다.
  // 요청만으로 바꾸면 실패한 블록과 버튼이 사라지거나(#311 리뷰), 지난 리포트를 다시 만들다
  // 실패했을 때 문장이 사라졌다 돌아온다
  const working = report.status === 'PENDING'
  const failed = report.status === 'FAILED'
  const done = report.status === 'COMPLETED'
  const concepts = report.weakConcepts.filter((c) => c.explanation || c.practice)

  return (
    <section
      aria-labelledby="report-ai-heading"
      className="bg-card flex flex-col gap-5 rounded-lg border p-6 sm:p-7"
    >
      {/* 보이는 안내다. 낭독은 화면에 늘 있는 ReportAnnouncer가 맡는다 — 이 구역은 리포트가 생길 때 새로 붙는다 */}
      {working ? (
        <p className="text-muted-foreground text-sm">
          AI가 분석 문장을 쓰고 있어요. 숫자는 먼저 볼 수 있어요.
        </p>
      ) : null}
      <div className="-order-1 flex items-center gap-3">
        {/* 결과 화면 AI 분석과 같은 화자 표시. 장식이라 alt를 비운다 */}
        <span className="bg-accent inline-flex size-11 flex-none overflow-hidden rounded-full">
          <img src={codingmonFace} alt="" width={44} height={44} className="block" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="report-ai-heading" className="text-foreground text-lg font-bold">
            AI 분석
          </h2>
          <p className="text-muted-foreground mt-0.5 text-[13px]">
            서버가 계산한 숫자를 AI가 쉬운 말로 풀어 썼어요. 숫자는 아래 표와 같아요.
          </p>
        </div>
      </div>

      {failed ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-destructive-text text-sm">
            {failureText(report.failureReason, '리포트를')}
          </p>
          {/* 지난 날짜면 위 [리포트 만들기]가 같은 일을 한다. 버튼을 둘 두지 않는다 */}
          {report.reportDate === today ? (
            <>
              <Button
                variant="secondary"
                loading={request.isPending}
                onClick={() => request.mutate()}
              >
                다시 시도
              </Button>
              <RequestError request={request} />
            </>
          ) : null}
        </div>
      ) : null}

      {done && !report.summary && concepts.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          이번 리포트에는 보여 줄 수 있는 AI 분석 문장이 없어요. 숫자는 아래 표에서 볼 수 있어요.
        </p>
      ) : null}
      {done && report.summary ? (
        <p className={`text-body-foreground text-base leading-[1.7] ${AI_TEXT}`}>
          {report.summary}
        </p>
      ) : null}
      {done && concepts.length > 0 ? (
        <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
          {concepts.map((concept) => (
            <li key={concept.slug} className="bg-muted flex min-w-0 flex-col gap-3 rounded-lg p-5">
              <h3 className="text-foreground flex items-center gap-2 text-base font-bold">
                {concept.name}
                <Badge tone="warning">취약</Badge>
              </h3>
              <dl className="m-0 flex flex-col gap-3">
                {concept.explanation ? (
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground text-[13px] font-semibold">
                      무엇이 어려웠나요
                    </dt>
                    <dd
                      className={`text-body-foreground m-0 text-[15px] leading-[1.65] ${AI_TEXT}`}
                    >
                      {concept.explanation}
                    </dd>
                  </div>
                ) : null}
                {concept.practice ? (
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground text-[13px] font-semibold">
                      이렇게 연습해 보세요
                    </dt>
                    <dd
                      className={`text-body-foreground m-0 text-[15px] leading-[1.65] ${AI_TEXT}`}
                    >
                      {concept.practice}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
