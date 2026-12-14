import { CheckCircle2, Lightbulb, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AnalysisResult, DetectedProblem, OverallStatus } from '@/lib/truthviz/types'
import { Card, CardHeader } from './shared'

const OVERALL: Record<OverallStatus, { label: string; Icon: typeof ShieldAlert; tone: string }> = {
  misleading: { label: 'Likely misleading', Icon: ShieldAlert, tone: 'bg-destructive-soft text-destructive' },
  questionable: { label: 'Needs review', Icon: ShieldQuestion, tone: 'bg-primary-soft text-accent-foreground' },
  accurate: { label: 'No issues found', Icon: ShieldCheck, tone: 'bg-teal-soft text-teal' },
}

const SEVERITY_TONE: Record<DetectedProblem['severity'], string> = {
  high: 'bg-destructive text-primary-foreground',
  medium: 'bg-destructive-soft text-destructive',
  low: 'bg-muted text-muted-foreground',
}

const CATEGORY_LABEL: Record<DetectedProblem['category'], string> = {
  scale: 'Scale',
  percentage: 'Percentage',
  statistics: 'Statistics',
}

export function ResultsSummary({ result }: { result: AnalysisResult }) {
  const overall = OVERALL[result.status]
  const allChecks = [...result.scale.checks, ...result.percentages.checks]
  const issueCount = allChecks.filter((c) => c.status === 'fail' || c.status === 'warning').length
  const passCount = allChecks.filter((c) => c.status === 'pass').length

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <div className={cn('flex size-12 shrink-0 items-center justify-center rounded-xl', overall.tone)}>
            <overall.Icon className="size-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium text-muted-foreground">Overall status</p>
            <p className="text-xl font-semibold">{overall.label}</p>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty">{result.summary}</p>
          </div>
        </div>
        <dl className="flex gap-6 border-t pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
          <div>
            <dt className="text-xs text-muted-foreground">Problems</dt>
            <dd className="font-mono text-2xl font-medium text-destructive">{result.problems.length}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Flagged checks</dt>
            <dd className="font-mono text-2xl font-medium">{issueCount}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Passed</dt>
            <dd className="font-mono text-2xl font-medium text-teal">{passCount}</dd>
          </div>
        </dl>
      </Card>

      {result.claim ? (
        <Card className="px-5 py-4">
          <p className="text-xs font-medium text-muted-foreground">Claim evaluated</p>
          <blockquote className="mt-1 border-l-2 border-primary pl-3 text-sm leading-relaxed">
            {`“${result.claim}”`}
          </blockquote>
        </Card>
      ) : null}

      <div className="grid items-start gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            icon={<ShieldAlert className="size-4.5" aria-hidden="true" />}
            title="Detected problems"
            description="Each finding with its evidence and explanation."
          />
          {result.problems.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground">No problems were detected.</p>
          ) : (
            <ol className="flex flex-col divide-y">
              {result.problems.map((problem) => (
                <li key={problem.id} className="flex flex-col gap-2 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-xs font-medium capitalize',
                        SEVERITY_TONE[problem.severity],
                      )}
                    >
                      {problem.severity}
                    </span>
                    <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                      {CATEGORY_LABEL[problem.category]}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold">{problem.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{problem.explanation}</p>
                  <p className="rounded-md bg-muted px-3 py-2 font-mono text-xs">
                    <span className="sr-only">Evidence: </span>
                    {problem.evidence}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            icon={<Lightbulb className="size-4.5" aria-hidden="true" />}
            title="Recommendations"
            description="How to correct the visualization."
          />
          <ul className="flex flex-col gap-3 px-5 py-4">
            {result.recommendations.map((rec) => (
              <li key={rec} className="flex items-start gap-2.5 text-sm leading-relaxed">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
                {rec}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
