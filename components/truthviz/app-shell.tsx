'use client'

import { useRef, useState } from 'react'
import { analyzeVisualization, BackendNotConfiguredError } from '@/lib/truthviz/api'
import { SAMPLE_RESULT } from '@/lib/truthviz/sample-data'
import type { AnalysisResult, ResultSource } from '@/lib/truthviz/types'
import { AnalysisCards } from './analysis-view'
import { ComparisonView } from './comparison-view'
import { DashboardView, type UploadState } from './dashboard-view'
import { ResultsSummary } from './results-view'
import { EmptyResults, PageHeader, SampleBanner } from './shared'
import { Sidebar, type ViewId } from './sidebar'

const VIEW_COPY: Record<Exclude<ViewId, 'dashboard'>, { eyebrow: string; title: string; description: string }> = {
  analysis: {
    eyebrow: 'Detection',
    title: 'Analysis Results',
    description: 'Findings from the three detectors: scale, percentages and statistical validity.',
  },
  results: {
    eyebrow: 'Summary',
    title: 'Results Dashboard',
    description: 'Overall verdict, detected problems with evidence, and recommended fixes.',
  },
  comparison: {
    eyebrow: 'Correction',
    title: 'Chart Comparison',
    description: 'The original visualization next to a corrected version built from the source data.',
  },
}

export function AppShell() {
  const [view, setView] = useState<ViewId>('dashboard')
  const [upload, setUpload] = useState<UploadState>({ chart: null, dataset: null, claim: '' })
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [source, setSource] = useState<ResultSource | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const mainRef = useRef<HTMLElement>(null)

  const navigate = (next: ViewId) => {
    setView(next)
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }

  const loadSample = () => {
    setResult(SAMPLE_RESULT)
    setSource('sample')
    setError(null)
    navigate('analysis')
  }

  const runAnalysis = async () => {
    if (!upload.chart || !upload.dataset) return
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setAnalyzing(true)
    setError(null)
    try {
      const data = await analyzeVisualization({
        chart: upload.chart,
        dataset: upload.dataset,
        claim: upload.claim,
        signal: controller.signal,
      })
      setResult(data)
      setSource('live')
      navigate('analysis')
    } catch (err) {
      if (controller.signal.aborted) return
      setError(
        err instanceof BackendNotConfiguredError
          ? err.message
          : err instanceof Error
            ? `Could not reach the analysis backend: ${err.message}`
            : 'Analysis failed for an unknown reason.',
      )
    } finally {
      if (abortRef.current === controller) setAnalyzing(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <Sidebar active={view} onNavigate={navigate} />
      <main ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
          {view === 'dashboard' ? (
            <DashboardView
              upload={upload}
              onUploadChange={setUpload}
              onAnalyze={runAnalysis}
              onSample={loadSample}
              analyzing={analyzing}
              error={error}
            />
          ) : (
            <>
              <PageHeader {...VIEW_COPY[view]} />
              <SampleBanner source={source} />
              {!result || !source ? (
                <EmptyResults onSample={loadSample} onUpload={() => navigate('dashboard')} />
              ) : view === 'analysis' ? (
                <AnalysisCards result={result} />
              ) : view === 'results' ? (
                <ResultsSummary result={result} />
              ) : (
                <ComparisonView result={result} source={source} chartFile={upload.chart} />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
