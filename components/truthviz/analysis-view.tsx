import { Percent, Ruler, Sigma } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AnalysisResult, DetectionCheck } from '@/lib/truthviz/types'
import { Card, CardHeader, formatP, StatusBadge } from './shared'

function CheckList({ checks }: { checks: DetectionCheck[] }) {
  return (
    <ul className="flex flex-col divide-y">
      {checks.map((check) => (
        <li key={check.id} className="flex flex-col gap-1.5 px-5 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium">{check.label}</p>
            <StatusBadge status={check.status} />
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{check.detail}</p>
          {check.evidence ? <p className="font-mono text-xs text-foreground/80">{check.evidence}</p> : null}
        </li>
      ))}
    </ul>
  )
}

function ScaleCard({ scale }: { scale: AnalysisResult['scale'] }) {
  return (
    <Card className="flex flex-col">
      <CardHeader
        icon={<Ruler className="size-4.5" aria-hidden="true" />}
        title="Misleading Scale Detection"
        description="Axis start, tick spacing, orientation and dual axes."
      />
      <dl className="grid grid-cols-2 gap-px border-b bg-border">
        <div className="bg-card px-5 py-3">
          <dt className="text-xs text-muted-foreground">Y-axis starts at</dt>
          <dd className="font-mono text-lg font-medium">{scale.yAxisStart ?? '—'}</dd>
        </div>
        <div className="bg-card px-5 py-3">
          <dt className="text-xs text-muted-foreground">Dataset minimum</dt>
          <dd className="font-mono text-lg font-medium">{scale.dataMinimum ?? '—'}</dd>
        </div>
      </dl>
      <CheckList checks={scale.checks} />
    </Card>
  )
}

function PercentageCard({ percentages }: { percentages: AnalysisResult['percentages'] }) {
  const displayedTotal = percentages.rows.reduce((sum, r) => sum + r.displayed, 0)
  const actualTotal = percentages.rows.reduce((sum, r) => sum + r.actual, 0)

  return (
    <Card className="flex flex-col">
      <CardHeader
        icon={<Percent className="size-4.5" aria-hidden="true" />}
        title="Incorrect Percentage Detection"
        description={`Displayed vs. recalculated shares · tolerance ±${percentages.tolerance} pts`}
      />
      <div className="overflow-x-auto border-b">
        <table className="w-full text-sm">
          <caption className="sr-only">Displayed and recalculated percentages by category</caption>
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th scope="col" className="px-5 py-2 font-medium">Category</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Shown</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Actual</th>
              <th scope="col" className="px-5 py-2 text-right font-medium">Δ</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {percentages.rows.map((row) => {
              const diff = row.displayed - row.actual
              const off = Math.abs(diff) > percentages.tolerance
              return (
                <tr key={row.category} className="border-t">
                  <th scope="row" className="px-5 py-2 text-left font-sans font-medium">{row.category}</th>
                  <td className="px-3 py-2 text-right">{row.displayed.toFixed(1)}%</td>
                  <td className="px-3 py-2 text-right">{row.actual.toFixed(1)}%</td>
                  <td className={cn('px-5 py-2 text-right', off ? 'font-medium text-destructive' : 'text-teal')}>
                    {diff > 0 ? '+' : ''}
                    {diff.toFixed(1)}
                  </td>
                </tr>
              )
            })}
            <tr className="border-t bg-muted/60">
              <th scope="row" className="px-5 py-2 text-left font-sans font-semibold">Total</th>
              <td className="px-3 py-2 text-right font-medium">{displayedTotal.toFixed(1)}%</td>
              <td className="px-3 py-2 text-right font-medium">{actualTotal.toFixed(1)}%</td>
              <td className="px-5 py-2" />
            </tr>
          </tbody>
        </table>
      </div>
      <CheckList checks={percentages.checks} />
    </Card>
  )
}

function StatisticsCard({ statistics }: { statistics: AnalysisResult['statistics'] }) {
  return (
    <Card className="flex flex-col">
      <CardHeader
        icon={<Sigma className="size-4.5" aria-hidden="true" />}
        title="Statistical Validation"
        description="Tests are reported only when the data structure justifies them."
      />
      <div className="flex flex-col gap-1 border-b px-5 py-3.5">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-lg font-medium">n = {statistics.sampleSize}</span>
          <span className="text-xs text-muted-foreground">across {statistics.groups} groups</span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{statistics.sampleSizeNote}</p>
      </div>

      <ul className="flex flex-col divide-y border-b">
        {statistics.tests.map((test) => (
          <li key={test.name} className="flex flex-col gap-1 px-5 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">{test.name}</p>
              {test.applicable && test.pValue !== undefined ? (
                <span
                  className={cn(
                    'font-mono text-xs font-medium',
                    test.pValue < 0.05 ? 'text-teal' : 'text-muted-foreground',
                  )}
                >
                  p = {formatP(test.pValue)}
                </span>
              ) : (
                <StatusBadge status="not_applicable" />
              )}
            </div>
            {test.applicable && test.statistic !== undefined ? (
              <p className="font-mono text-xs text-foreground/80">
                {test.statisticLabel ?? 'stat'}
                {test.degreesOfFreedom ? `(${test.degreesOfFreedom})` : ''} = {test.statistic.toFixed(2)}
              </p>
            ) : null}
            <p className="text-sm leading-relaxed text-muted-foreground">{test.reason}</p>
          </li>
        ))}
      </ul>

      {statistics.confidenceIntervals.length > 0 ? (
        <div className="flex flex-col gap-2 px-5 py-3.5">
          <p className="text-xs font-medium text-muted-foreground">Confidence intervals</p>
          <ul className="flex flex-col gap-1.5">
            {statistics.confidenceIntervals.map((ci) => (
              <li key={ci.metric} className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                <span>{ci.metric}</span>
                <span className="font-mono text-xs">
                  {ci.estimate} [{ci.lower}, {ci.upper}] {ci.unit} · {ci.level}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {statistics.claimAssessment ? (
        <p className="mt-auto border-t bg-primary-soft px-5 py-3 text-sm leading-relaxed text-accent-foreground">
          {statistics.claimAssessment}
        </p>
      ) : null}
    </Card>
  )
}

export function AnalysisCards({ result }: { result: AnalysisResult }) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-3">
      <ScaleCard scale={result.scale} />
      <PercentageCard percentages={result.percentages} />
      <StatisticsCard statistics={result.statistics} />
    </div>
  )
}
