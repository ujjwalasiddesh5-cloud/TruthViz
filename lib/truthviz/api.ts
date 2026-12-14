import type { AnalysisResult } from './types'

export const API_BASE_URL = process.env.NEXT_PUBLIC_TRUTHVIZ_API_URL?.replace(/\/$/, '')

export const ACCEPTED_CHART_TYPES = ['image/png', 'image/jpeg', 'image/webp']
export const ACCEPTED_CHART_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp']
export const ACCEPTED_DATASET_EXTENSIONS = ['.csv', '.xlsx']
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

export class BackendNotConfiguredError extends Error {
  constructor() {
    super(
      'No analysis backend is connected. Set NEXT_PUBLIC_TRUTHVIZ_API_URL to your FastAPI server URL to run real detections.',
    )
    this.name = 'BackendNotConfiguredError'
  }
}

export function hasExtension(file: File, extensions: string[]) {
  const name = file.name.toLowerCase()
  return extensions.some((ext) => name.endsWith(ext))
}

export function validateChartFile(file: File): string | null {
  if (!hasExtension(file, ACCEPTED_CHART_EXTENSIONS)) return 'Chart must be a PNG, JPG or WebP image.'
  if (file.size > MAX_UPLOAD_BYTES) return 'Chart image must be 10 MB or smaller.'
  return null
}

export function validateDatasetFile(file: File): string | null {
  if (!hasExtension(file, ACCEPTED_DATASET_EXTENSIONS)) return 'Dataset must be a CSV or XLSX file.'
  if (file.size > MAX_UPLOAD_BYTES) return 'Dataset must be 10 MB or smaller.'
  return null
}

export async function analyzeVisualization(input: {
  chart: File
  dataset: File
  claim?: string
  signal?: AbortSignal
}): Promise<AnalysisResult> {
  if (!API_BASE_URL) throw new BackendNotConfiguredError()

  const body = new FormData()
  body.append('chart_image', input.chart)
  body.append('dataset', input.dataset)
  const claim = input.claim?.trim()
  if (claim) body.append('claim', claim)

  const response = await fetch(`${API_BASE_URL}/api/v1/analyze`, {
    method: 'POST',
    body,
    signal: input.signal,
  })

  if (!response.ok) {
    let message = `Analysis failed (HTTP ${response.status}).`
    try {
      const payload = await response.json()
      if (typeof payload?.detail === 'string') message = payload.detail
    } catch {
      // Non-JSON error body; keep the generic message.
    }
    throw new Error(message)
  }

  return (await response.json()) as AnalysisResult
}
