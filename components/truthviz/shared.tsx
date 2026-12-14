import { AlertTriangle, CheckCircle2, FlaskConical, MinusCircle, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { CheckStatus, ResultSource } from '@/lib/truthviz/types'

const STATUS_META: Record<CheckStatus, { label: string; className: string; Icon: typeof CheckCircle2 }> = {
  pass: { label: 'Pass', className: 'bg-teal-soft text-teal', Icon: CheckCircle2 },
  warning: { label: 'Review', className: 'bg-destructive-soft text-destructive', Icon: AlertTriangle },
  fail: { label: 'Issue', className: 'bg-destructive text-primary-foreground', Icon: XCircle },
  not_applicable: { label: 'N/A', className: 'bg-muted text-muted-foreground', Icon: MinusCircle },
}

export function StatusBadge({ status, className }: { status: CheckStatus; className?: string }) {
  const { label, className: tone, Icon } = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        tone,
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={cn('rounded-xl border bg-card text-card-foreground shadow-xs', className)}>
      {children}
    </section>
  )
}

export function CardHeader({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <header className="flex items-start justify-between gap-4 border-b px-5 py-4">
      <div className="flex items-start gap-3">
        {icon ? (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            {icon}
          </div>
        ) : null}
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-semibold text-balance">{title}</h2>
          {description ? <p className="text-sm leading-relaxed text-muted-foreground">{description}</p> : null}
        </div>
      </div>
      {action}
    </header>
  )
}

export function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-teal">{eyebrow}</p>
      <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">{title}</h1>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base text-pretty">{description}</p>
    </div>
  )
}

export function SampleBanner({ source }: { source: ResultSource | null }) {
  if (source !== 'sample') return null
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-lg border border-primary/25 bg-primary-soft px-4 py-3 text-sm text-accent-foreground"
    >
      <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p className="leading-relaxed">
        <span className="font-semibold">Sample preview.</span> These values are illustrative placeholders that show how
        results will be laid out. They are not detection results for any uploaded chart.
      </p>
    </div>
  )
}

export function EmptyResults({ onSample, onUpload }: { onSample: () => void; onUpload: () => void }) {
  return (
    <Card className="flex flex-col items-center gap-4 px-6 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <FlaskConical className="size-6" aria-hidden="true" />
      </div>
      <div className="flex max-w-md flex-col gap-1.5">
        <h2 className="text-lg font-semibold">No analysis yet</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Upload a chart and its source dataset to run a detection, or open the sample preview to see how results are
          presented.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={onUpload}>Upload files</Button>
        <Button variant="outline" onClick={onSample}>
          View sample preview
        </Button>
      </div>
    </Card>
  )
}

export function formatP(p: number) {
  return p < 0.001 ? '< 0.001' : p.toFixed(3)
}
