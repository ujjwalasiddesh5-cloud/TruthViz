/**
 * Response contract expected from the TruthViz FastAPI backend
 * (POST /api/v1/analyze). Keep in sync with the Pydantic models.
 */

export type CheckStatus = 'pass' | 'warning' | 'fail' | 'not_applicable'

export type OverallStatus = 'misleading' | 'questionable' | 'accurate'

export interface DetectionCheck {
  id: string
  label: string
  status: CheckStatus
  detail: string
  evidence?: string
}

export interface PercentageRow {
  category: string
  displayed: number
  actual: number
}

export interface StatisticalTest {
  name: 'T-test' | 'ANOVA' | 'Chi-square'
  applicable: boolean
  reason: string
  statistic?: number
  statisticLabel?: string
  degreesOfFreedom?: string
  pValue?: number
}

export interface ConfidenceInterval {
  metric: string
  level: number
  estimate: number
  lower: number
  upper: number
  unit?: string
}

export interface DetectedProblem {
  id: string
  title: string
  category: 'scale' | 'percentage' | 'statistics'
  severity: 'high' | 'medium' | 'low'
  explanation: string
  evidence: string
}

export interface ChartSeriesPoint {
  label: string
  value: number
}

export interface ChartSpec {
  title: string
  yLabel: string
  yMin: number
  yMax: number
  data: ChartSeriesPoint[]
}

export interface AnalysisResult {
  id: string
  status: OverallStatus
  summary: string
  claim?: string
  scale: {
    yAxisStart: number | null
    dataMinimum: number | null
    checks: DetectionCheck[]
  }
  percentages: {
    rows: PercentageRow[]
    tolerance: number
    checks: DetectionCheck[]
  }
  statistics: {
    sampleSize: number
    groups: number
    sampleSizeNote: string
    tests: StatisticalTest[]
    confidenceIntervals: ConfidenceInterval[]
    claimAssessment?: string
  }
  problems: DetectedProblem[]
  recommendations: string[]
  charts: {
    original: ChartSpec
    corrected: ChartSpec
  }
}

export type ResultSource = 'live' | 'sample'
