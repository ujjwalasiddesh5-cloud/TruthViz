import type { AnalysisResult } from './types'

/**
 * Illustrative preview data used only to show the interface layout.
 * These values were written by hand and are NOT the output of any detector.
 */
export const SAMPLE_RESULT: AnalysisResult = {
  id: 'sample-preview',
  status: 'misleading',
  summary:
    'Example scenario: a bar chart of quarterly satisfaction scores uses a truncated y-axis and a pie chart whose slices sum to more than 100%.',
  claim: 'Customer satisfaction rose significantly in Q4.',
  scale: {
    yAxisStart: 50,
    dataMinimum: 51.2,
    checks: [
      {
        id: 'y-start',
        label: 'Y-axis starting point',
        status: 'fail',
        detail: 'Axis begins at 50 instead of 0, exaggerating a 3.4-point change into a ~3.8× difference between the Q1 and Q4 bar heights in bar height.',
        evidence: 'Detected axis min: 50 · Dataset min: 51.2',
      },
      {
        id: 'tick-intervals',
        label: 'Unequal tick intervals',
        status: 'pass',
        detail: 'Tick marks are evenly spaced at 1-point intervals.',
      },
      {
        id: 'inverted-axis',
        label: 'Inverted axis',
        status: 'pass',
        detail: 'Values increase upward; axis orientation is standard.',
      },
      {
        id: 'dual-axis',
        label: 'Dual-axis detection',
        status: 'not_applicable',
        detail: 'Only one y-axis was found in the chart.',
      },
    ],
  },
  percentages: {
    tolerance: 0.5,
    rows: [
      { category: 'Product A', displayed: 42, actual: 38.6 },
      { category: 'Product B', displayed: 31, actual: 29.4 },
      { category: 'Product C', displayed: 18, actual: 17.5 },
      { category: 'Product D', displayed: 14, actual: 14.5 },
    ],
    checks: [
      {
        id: 'sum',
        label: 'Displayed shares sum to 100%',
        status: 'fail',
        detail: 'Displayed slices total 105%; recalculated shares from the dataset total 100%.',
      },
      {
        id: 'largest-gap',
        label: 'Largest discrepancy',
        status: 'warning',
        detail: 'Product A is shown 3.4 points higher than the dataset supports.',
      },
    ],
  },
  statistics: {
    sampleSize: 412,
    groups: 4,
    sampleSizeNote: 'About 103 responses per quarter. Adequate for describing levels, but underpowered to detect a 1.5-point change.',
    tests: [
      {
        name: 'T-test',
        applicable: true,
        reason: "Welch's t-test comparing Q3 and Q4 means (claim targets these two periods).",
        statistic: 0.84,
        statisticLabel: 't',
        degreesOfFreedom: '203.6',
        pValue: 0.402,
      },
      {
        name: 'ANOVA',
        applicable: true,
        reason: 'One-way ANOVA across all four quarters.',
        statistic: 1.12,
        statisticLabel: 'F',
        degreesOfFreedom: '3, 408',
        pValue: 0.341,
      },
      {
        name: 'Chi-square',
        applicable: true,
        reason: 'Test of independence on satisfied / not-satisfied counts by quarter.',
        statistic: 2.9,
        statisticLabel: 'χ²',
        degreesOfFreedom: '3',
        pValue: 0.407,
      },
    ],
    confidenceIntervals: [
      { metric: 'Q4 − Q3 difference', level: 95, estimate: 1.5, lower: -2.1, upper: 5.1, unit: 'pts' },
      { metric: 'Q4 mean score', level: 95, estimate: 54.6, lower: 51.9, upper: 57.3, unit: 'pts' },
    ],
    claimAssessment:
      'The claim of a "significant" rise is not supported: the Q3–Q4 difference is not statistically significant and its confidence interval includes zero.',
  },
  problems: [
    {
      id: 'p1',
      title: 'Truncated y-axis exaggerates growth',
      category: 'scale',
      severity: 'high',
      explanation: 'Starting the axis at 50 makes a 6.6% relative increase look like the score quadrupled.',
      evidence: 'Axis min 50 vs. data range 51.2 – 54.6',
    },
    {
      id: 'p2',
      title: 'Percentages total 105%',
      category: 'percentage',
      severity: 'high',
      explanation: 'Part-to-whole charts must sum to 100%. Product A is overstated by 3.4 points.',
      evidence: 'Displayed 42 + 31 + 18 + 14 = 105',
    },
    {
      id: 'p3',
      title: 'Claim of significance not supported',
      category: 'statistics',
      severity: 'medium',
      explanation: 'No test reaches p < 0.05 and the 95% CI for the Q4 change spans zero.',
      evidence: 't = 0.84, p = 0.402 · CI [−2.1, 5.1]',
    },
  ],
  recommendations: [
    'Start bar-chart y-axes at zero, or switch to a line or dot plot and label the axis break clearly.',
    'Recompute pie slices from the raw counts so they sum to exactly 100%.',
    'Replace "significantly" with neutral wording, or report the test result and confidence interval.',
    'Show the sample size per quarter (n ≈ 103) alongside the chart.',
  ],
  charts: {
    original: {
      title: 'Customer satisfaction by quarter',
      yLabel: 'Score',
      yMin: 50,
      yMax: 55,
      data: [
        { label: 'Q1', value: 51.2 },
        { label: 'Q2', value: 52.0 },
        { label: 'Q3', value: 53.1 },
        { label: 'Q4', value: 54.6 },
      ],
    },
    corrected: {
      title: 'Customer satisfaction by quarter',
      yLabel: 'Score',
      yMin: 0,
      yMax: 60,
      data: [
        { label: 'Q1', value: 51.2 },
        { label: 'Q2', value: 52.0 },
        { label: 'Q3', value: 53.1 },
        { label: 'Q4', value: 54.6 },
      ],
    },
  },
}
