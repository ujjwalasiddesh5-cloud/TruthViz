'use client'

import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { AnalysisResult, ChartSpec, ResultSource } from '@/lib/truthviz/types'
import { Card } from './shared'

function SpecChart({ spec, color }: { spec: ChartSpec; color: string }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`${spec.title}, y-axis from ${spec.yMin} to ${spec.yMax}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={spec.data} margin={{ top: 20, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
          <YAxis
            domain={[spec.yMin, spec.yMax]}
            allowDataOverflow
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          />
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} isAnimationActive={false}>
            <LabelList dataKey="value" position="top" style={{ fill: 'var(--foreground)', fontSize: 11 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function Panel({
  tag,
  tagClass,
  title,
  caption,
  children,
}: {
  tag: string
  tagClass: string
  title: string
  caption: string
  children: React.ReactNode
}) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tagClass}`}>{tag}</span>
      </div>
      <div className="p-4">{children}</div>
      <p className="mt-auto border-t px-5 py-3 font-mono text-xs text-muted-foreground">{caption}</p>
    </Card>
  )
}

export function ComparisonView({
  result,
  source,
  chartFile,
}: {
  result: AnalysisResult
  source: ResultSource
  chartFile: File | null
}) {
  const { original, corrected } = result.charts
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null)
  const showUploaded = source === 'live' && chartFile

  useEffect(() => {
    if (!showUploaded || !chartFile) {
      setUploadedUrl(null)
      return
    }
    const url = URL.createObjectURL(chartFile)
    setUploadedUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [showUploaded, chartFile])

  const first = original.data[0]?.value ?? 0
  const last = original.data[original.data.length - 1]?.value ?? 0
  const visualRatio = (last - original.yMin) / Math.max(first - original.yMin, 0.0001)
  const actualRatio = last / Math.max(first, 0.0001)

  return (
    <div className="flex flex-col gap-5">
      <div className="grid items-stretch gap-5 lg:grid-cols-[1fr_auto_1fr]">
        <Panel
          tag="Original"
          tagClass="bg-destructive-soft text-destructive"
          title={original.title}
          caption={`Y-axis ${original.yMin} – ${original.yMax}`}
        >
          {uploadedUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={uploadedUrl} alt="Uploaded original chart" className="h-64 w-full rounded-md object-contain" />
          ) : (
            <SpecChart spec={original} color="var(--chart-3)" />
          )}
        </Panel>

        <div className="flex items-center justify-center text-muted-foreground" aria-hidden="true">
          <ArrowRight className="size-5 rotate-90 lg:rotate-0" />
        </div>

        <Panel
          tag="Corrected"
          tagClass="bg-teal-soft text-teal"
          title={corrected.title}
          caption={`Y-axis ${corrected.yMin} – ${corrected.yMax}`}
        >
          <SpecChart spec={corrected} color="var(--chart-2)" />
        </Panel>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="px-5 pt-4 text-left text-sm font-semibold">Before and after</caption>
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th scope="col" className="px-5 py-2 font-medium">Property</th>
              <th scope="col" className="px-5 py-2 font-medium">Original</th>
              <th scope="col" className="px-5 py-2 font-medium">Corrected</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t">
              <th scope="row" className="px-5 py-2.5 text-left font-medium">Y-axis range</th>
              <td className="px-5 py-2.5 font-mono">{original.yMin} – {original.yMax}</td>
              <td className="px-5 py-2.5 font-mono">{corrected.yMin} – {corrected.yMax}</td>
            </tr>
            <tr className="border-t">
              <th scope="row" className="px-5 py-2.5 text-left font-medium">
                Apparent {original.data[0]?.label} → {original.data[original.data.length - 1]?.label} growth
              </th>
              <td className="px-5 py-2.5 font-mono text-destructive">{visualRatio.toFixed(1)}× bar height</td>
              <td className="px-5 py-2.5 font-mono text-teal">{actualRatio.toFixed(2)}× bar height</td>
            </tr>
            <tr className="border-t">
              <th scope="row" className="px-5 py-2.5 text-left font-medium">Data points</th>
              <td className="px-5 py-2.5 font-mono">{original.data.length}</td>
              <td className="px-5 py-2.5 font-mono">{corrected.data.length}</td>
            </tr>
          </tbody>
        </table>
      </Card>
    </div>
  )
}
