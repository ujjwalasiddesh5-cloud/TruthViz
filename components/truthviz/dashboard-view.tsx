'use client'

import { Loader2, Percent, Ruler, ScanSearch, Sigma } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  ACCEPTED_CHART_EXTENSIONS,
  ACCEPTED_CHART_TYPES,
  ACCEPTED_DATASET_EXTENSIONS,
  API_BASE_URL,
  validateChartFile,
  validateDatasetFile,
} from '@/lib/truthviz/api'
import { FileDropzone } from './file-dropzone'
import { Card, CardHeader, PageHeader } from './shared'

const CAPABILITIES = [
  { Icon: Ruler, title: 'Scale', text: 'Truncated, uneven, inverted and dual axes.' },
  { Icon: Percent, title: 'Percentages', text: 'Displayed shares recalculated from the data.' },
  { Icon: Sigma, title: 'Statistics', text: 'Sample size and significance of the claim.' },
]

export interface UploadState {
  chart: File | null
  dataset: File | null
  claim: string
}

export function DashboardView({
  upload,
  onUploadChange,
  onAnalyze,
  onSample,
  analyzing,
  error,
}: {
  upload: UploadState
  onUploadChange: (next: UploadState) => void
  onAnalyze: () => void
  onSample: () => void
  analyzing: boolean
  error: string | null
}) {
  const [chartError, setChartError] = useState<string | null>(null)
  const [datasetError, setDatasetError] = useState<string | null>(null)
  const [chartUrl, setChartUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!upload.chart) {
      setChartUrl(null)
      return
    }
    const url = URL.createObjectURL(upload.chart)
    setChartUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [upload.chart])

  const canAnalyze = Boolean(upload.chart && upload.dataset) && !analyzing

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="TruthViz"
        title="Misleading Data Visualization Detector"
        description="Upload a chart image together with the dataset it was built from. TruthViz compares what the chart shows against what the data supports and flags distorted scales, wrong percentages and unsupported claims."
      />

      <ul className="grid gap-3 sm:grid-cols-3">
        {CAPABILITIES.map(({ Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3 rounded-lg border bg-card px-4 py-3">
            <Icon className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <Card>
        <CardHeader
          icon={<ScanSearch className="size-4.5" aria-hidden="true" />}
          title="New analysis"
          description="Both files are required. Files are sent only to your configured analysis backend."
        />
        <form
          className="flex flex-col gap-6 p-5"
          onSubmit={(e) => {
            e.preventDefault()
            if (canAnalyze) onAnalyze()
          }}
        >
          <div className="grid gap-6 md:grid-cols-2">
            <FileDropzone
              label="Chart image"
              hint="PNG, JPG or WebP · up to 10 MB"
              accept={[...ACCEPTED_CHART_TYPES, ...ACCEPTED_CHART_EXTENSIONS].join(',')}
              file={upload.chart}
              error={chartError}
              preview={
                chartUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={chartUrl}
                    alt="Preview of the uploaded chart"
                    className="max-h-48 w-full rounded-md bg-muted object-contain"
                  />
                ) : null
              }
              onSelect={(file) => {
                const message = validateChartFile(file)
                setChartError(message)
                if (!message) onUploadChange({ ...upload, chart: file })
              }}
              onClear={() => onUploadChange({ ...upload, chart: null })}
            />
            <FileDropzone
              label="Source dataset"
              hint="CSV or XLSX · up to 10 MB"
              accept={[
                ...ACCEPTED_DATASET_EXTENSIONS,
                'text/csv',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
              ].join(',')}
              file={upload.dataset}
              error={datasetError}
              onSelect={(file) => {
                const message = validateDatasetFile(file)
                setDatasetError(message)
                if (!message) onUploadChange({ ...upload, dataset: file })
              }}
              onClear={() => onUploadChange({ ...upload, dataset: null })}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="claim" className="text-sm font-medium">
              Conclusion or claim <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="claim"
              rows={3}
              maxLength={1000}
              value={upload.claim}
              onChange={(e) => onUploadChange({ ...upload, claim: e.target.value })}
              placeholder="e.g. Sales grew significantly after the campaign launched."
              className="w-full resize-y rounded-lg border border-input bg-card px-3 py-2 text-sm leading-relaxed placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
            />
            <p className="text-xs text-muted-foreground">
              When provided, the statistical validation checks whether the data supports this statement.
            </p>
          </div>

          {error ? (
            <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-soft px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {API_BASE_URL ? (
                <>
                  Sends to <span className="font-mono">{API_BASE_URL}/api/v1/analyze</span>
                </>
              ) : (
                'No backend configured yet — analysis requests will not run.'
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={onSample}>
                View sample preview
              </Button>
              <Button type="submit" disabled={!canAnalyze}>
                {analyzing ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {analyzing ? 'Analysing…' : 'Analyse'}
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  )
}
