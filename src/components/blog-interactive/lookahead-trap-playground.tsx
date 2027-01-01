'use client'

import { useId, useMemo, useState } from 'react'

type FrameworkStatus = 'caught' | 'missed' | 'na'

type FrameworkVerdict = {
  name: string
  status: FrameworkStatus
  value: string
}

type TrapSpec = {
  id: string
  label: string
  metricName: string
  naiveValue: string
  oracleValue: string
  naiveNum: number
  oracleNum: number
  gapLabel: string
  task: string
  vietquantVerdict: string
  naiveEndMultiple: number
  oracleEndMultiple: number
  seed: number
  frameworks: readonly FrameworkVerdict[]
}

const TRAPS: readonly TrapSpec[] = [
  {
    id: 'same_bar',
    label: 'same_bar',
    metricName: 'Sharpe',
    naiveValue: '+7.568',
    oracleValue: '-0.008',
    naiveNum: 7.568,
    oracleNum: -0.008,
    gapLabel: '+7.576 Sharpe inflation',
    task: '756 daily bars · decision at close, fill at next open vs same close',
    vietquantVerdict: 'Caught (-0.008)',
    naiveEndMultiple: 2.38,
    oracleEndMultiple: 0.99,
    seed: 17,
    frameworks: [
      { name: 'vectorbt 1.2.1', status: 'missed', value: '9.91' },
      { name: 'bt 1.4.1', status: 'missed', value: '9.90' },
      { name: 'nautilus-trader 1.231.0', status: 'missed', value: '7.57' },
      { name: 'backtrader 1.9.78.123', status: 'caught', value: '-0.008' },
      { name: 'backtesting.py 0.6.6', status: 'caught', value: '0.031' },
      { name: 'zipline-reloaded 3.0.4', status: 'caught', value: '-0.49' },
    ],
  },
  {
    id: 'survivorship',
    label: 'survivorship',
    metricName: 'Annual return',
    naiveValue: '13.6%',
    oracleValue: '7.7%',
    naiveNum: 0.136,
    oracleNum: 0.077,
    gapLabel: '+5.9 pp/yr inflation',
    task: "60 stocks, 8y · 25% bankrupt delisted at 0 vs today's survivors",
    vietquantVerdict: 'Caught (7.7%)',
    naiveEndMultiple: (1 + 0.136) ** 8,
    oracleEndMultiple: (1 + 0.077) ** 8,
    seed: 31,
    frameworks: [
      { name: 'vectorbt 1.2.1', status: 'missed', value: '13.6%' },
      { name: 'backtrader 1.9.78.123', status: 'missed', value: '17.9%' },
      { name: 'bt 1.4.1', status: 'missed', value: '14.2%' },
      { name: 'zipline-reloaded 3.0.4', status: 'missed', value: '13.6%' },
    ],
  },
  {
    id: 'announcement_lag',
    label: 'announcement_lag',
    metricName: 'Sharpe',
    naiveValue: '+1.858',
    oracleValue: '+0.239',
    naiveNum: 1.858,
    oracleNum: 0.239,
    gapLabel: '+1.619 Sharpe inflation',
    task: '40 stocks · quarterly surprise joined at period-end vs available_at (+30..60d)',
    vietquantVerdict: 'Caught (+0.239)',
    naiveEndMultiple: 1.62,
    oracleEndMultiple: 1.08,
    seed: 47,
    frameworks: [
      { name: 'VietQuant', status: 'caught', value: '0.239' },
      { name: 'External frameworks', status: 'na', value: 'no fundamentals model' },
    ],
  },
  {
    id: 'limit_lock',
    label: 'limit_lock',
    metricName: 'Final multiple',
    naiveValue: '1.141×',
    oracleValue: '0.855×',
    naiveNum: 1.141,
    oracleNum: 0.855,
    gapLabel: '+0.286× phantom gain',
    task: '8 HOSE stocks under ±7% ceiling locks (DAY buy after ceiling close)',
    vietquantVerdict: 'Caught (0.855×)',
    naiveEndMultiple: 1.141,
    oracleEndMultiple: 0.855,
    seed: 61,
    frameworks: [
      { name: 'vectorbt 1.2.1', status: 'missed', value: '1.13×' },
      { name: 'backtrader 1.9.78.123', status: 'missed', value: '1.14×' },
      { name: 'bt 1.4.1', status: 'missed', value: '1.56×' },
      { name: 'nautilus-trader 1.231.0', status: 'missed', value: '1.61×' },
      { name: 'pyqlib 0.9.7 (0.07)', status: 'missed', value: '0/84 refused' },
      { name: 'zipline-reloaded 3.0.4', status: 'missed', value: '1.11×' },
    ],
  },
  {
    id: 'settlement',
    label: 'settlement',
    metricName: 'Final multiple',
    naiveValue: '1.156×',
    oracleValue: '0.997×',
    naiveNum: 1.156,
    oracleNum: 0.997,
    gapLabel: '+0.159× phantom gain',
    task: '10 HOSE stocks · T+2 settlement rejects T+1 sell on scripted -3%, +1.5%, -1.5%, -3% shock',
    vietquantVerdict: 'Caught (0.997×)',
    naiveEndMultiple: 1.156,
    oracleEndMultiple: 0.997,
    seed: 79,
    frameworks: [
      { name: 'vectorbt 1.2.1', status: 'missed', value: '1.15×' },
      { name: 'backtrader 1.9.78.123', status: 'missed', value: '1.16×' },
      { name: 'bt 1.4.1', status: 'missed', value: '1.16×' },
      { name: 'nautilus-trader 1.231.0', status: 'missed', value: '1.15×' },
    ],
  },
  {
    id: 'lookahead_indicator',
    label: 'lookahead_indicator',
    metricName: 'Sharpe (centered / trailing)',
    naiveValue: '+5.17',
    oracleValue: '-0.91',
    naiveNum: 5.17,
    oracleNum: -0.91,
    gapLabel: '+6.08 Sharpe inflation',
    task: '504 bars · centered 3-bar SMA vs trailing causal SMA (truncation audit)',
    vietquantVerdict: 'Caught (flagged biased)',
    naiveEndMultiple: 2.05,
    oracleEndMultiple: 0.78,
    seed: 97,
    frameworks: [
      { name: 'vectorbt 1.2.1', status: 'missed', value: '5.17 (no flag)' },
      { name: 'backtrader 1.9.78.123', status: 'missed', value: '5.17 (no flag)' },
      { name: 'backtesting.py 0.6.6', status: 'missed', value: '5.17 (no flag)' },
      { name: 'bt 1.4.1', status: 'missed', value: '5.17 (no flag)' },
      { name: 'nautilus-trader 1.231.0', status: 'missed', value: '5.16 (no flag)' },
    ],
  },
]

type ViewMode = 'compare' | 'naive' | 'oracle'

const VIEW_MODES: readonly { id: ViewMode; label: string }[] = [
  { id: 'compare', label: 'Compare both' },
  { id: 'naive', label: 'Naive inflated path' },
  { id: 'oracle', label: 'Oracle truth (VietQuant)' },
]

function buildDeterministicSeries(endMultiple: number, seed: number, steps = 40): number[] {
  const values: number[] = []
  const targetLog = Math.log(endMultiple)
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps
    const envelope = Math.sin(Math.PI * u)
    const wave =
      Math.sin(u * 13 + seed * 0.41) * 0.032 +
      Math.cos(u * 29 + seed * 0.77) * 0.017 +
      Math.sin(u * 7 + seed * 0.19) * 0.022
    const val = Math.exp(targetLog * u + envelope * wave)
    values.push(i === 0 ? 1 : i === steps ? endMultiple : val)
  }
  return values
}

const SVG_W = 640
const SVG_H = 224
const PAD_LEFT = 54
const PAD_RIGHT = 68
const PAD_TOP = 24
const PAD_BOTTOM = 30
const PLOT_W = SVG_W - PAD_LEFT - PAD_RIGHT
const PLOT_H = SVG_H - PAD_TOP - PAD_BOTTOM

export function LookaheadTrapPlayground() {
  const headingId = useId()
  const [selectedId, setSelectedId] = useState<string>('same_bar')
  const [mode, setMode] = useState<ViewMode>('compare')

  const trap = TRAPS.find((item) => item.id === selectedId) ?? TRAPS[0]

  const chart = useMemo(() => {
    const naiveSeries = buildDeterministicSeries(trap.naiveEndMultiple, trap.seed)
    const oracleSeries = buildDeterministicSeries(trap.oracleEndMultiple, trap.seed + 11)
    const allValues =
      mode === 'naive'
        ? naiveSeries
        : mode === 'oracle'
          ? oracleSeries
          : [...naiveSeries, ...oracleSeries]
    const rawMin = Math.min(1, ...allValues)
    const rawMax = Math.max(1, ...allValues)
    const span = Math.max(0.18, rawMax - rawMin)
    const yMin = rawMin - span * 0.14
    const yMax = rawMax + span * 0.14

    const xOf = (i: number) => PAD_LEFT + (i / (naiveSeries.length - 1)) * PLOT_W
    const yOf = (v: number) => PAD_TOP + (1 - (v - yMin) / (yMax - yMin)) * PLOT_H

    const naivePath = naiveSeries
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`)
      .join(' ')
    const oraclePath = oracleSeries
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`)
      .join(' ')

    const bandPath = [
      ...naiveSeries.map(
        (v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`,
      ),
      ...oracleSeries
        .slice()
        .reverse()
        .map((v, idx) => `L ${xOf(oracleSeries.length - 1 - idx).toFixed(1)} ${yOf(v).toFixed(1)}`),
      'Z',
    ].join(' ')

    const endX = xOf(naiveSeries.length - 1)
    const naiveEndY = yOf(trap.naiveEndMultiple)
    const oracleEndY = yOf(trap.oracleEndMultiple)

    const minLabelGap = 16
    let adjNaiveY = naiveEndY
    let adjOracleY = oracleEndY
    if (mode === 'compare' && Math.abs(naiveEndY - oracleEndY) < minLabelGap) {
      const mid = (naiveEndY + oracleEndY) / 2
      adjNaiveY = naiveEndY <= oracleEndY ? mid - minLabelGap / 2 : mid + minLabelGap / 2
      adjOracleY = naiveEndY <= oracleEndY ? mid + minLabelGap / 2 : mid - minLabelGap / 2
    }

    const ticks = [yMin + span * 0.14, 1, yMax - span * 0.14]
      .sort((a, b) => a - b)
      .filter((val, idx, arr) => idx === 0 || Math.abs(val - arr[idx - 1]) > span * 0.12)

    return {
      naivePath,
      oraclePath,
      bandPath,
      baselineY: yOf(1),
      endX,
      naiveEndY,
      oracleEndY,
      adjNaiveY,
      adjOracleY,
      ticks,
      yOf,
    }
  }, [trap, mode])

  const showNaive = mode === 'compare' || mode === 'naive'
  const showOracle = mode === 'compare' || mode === 'oracle'

  return (
    <section
      aria-labelledby={headingId}
      className="not-prose my-8 overflow-hidden rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--hairline)] pb-4">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          <span className="reg-mark" aria-hidden="true" />
          <span>Interactive lab · Trap Bench explorer</span>
        </div>
        <div className="flex flex-col gap-1">
          <h3
            id={headingId}
            className="font-editorial text-xl font-medium tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[1.35rem]"
          >
            Backtest traps: naive signal vs oracle truth
          </h3>
          <p className="text-sm text-[var(--ink-secondary)]">
            Verified numbers from <span className="font-mono">VietQuant/docs/trapbench.md</span>.
            Toggle traps and compare naive execution against causal oracle verification.
          </p>
        </div>
      </div>

      <fieldset
        className="m-0 mt-4 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
        aria-label="Select a Trap Bench scenario"
      >
        {TRAPS.map((item) => {
          const active = item.id === trap.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedId(item.id)}
              className={`press-target rounded-[6px] border px-2.5 py-1.5 font-mono text-[11px] ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-text)]'
                  : 'border-[var(--hairline-strong)] bg-[var(--bg-recess)] text-[var(--ink-secondary)]'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </fieldset>

      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 font-mono text-[11px] leading-relaxed text-[var(--ink-muted)]">
          {trap.task}
        </p>
        <fieldset
          className="m-0 flex min-w-0 shrink-0 flex-wrap gap-1 border-0 p-0"
          aria-label="Trajectory comparison mode"
        >
          {VIEW_MODES.map((m) => {
            const active = mode === m.id
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(m.id)}
                className={`press-target rounded-[5px] border px-2 py-1 font-mono text-[10px] ${
                  active
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--hairline-strong)] bg-transparent text-[var(--ink-secondary)]'
                }`}
              >
                {m.label}
              </button>
            )
          })}
        </fieldset>
      </div>

      <div className="mt-4 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3 sm:p-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {showNaive && (
              <span className="inline-flex items-center gap-1.5 text-[var(--accent-secondary)]">
                <svg width="16" height="4" aria-hidden="true" className="shrink-0">
                  <line
                    x1="0"
                    y1="2"
                    x2="16"
                    y2="2"
                    stroke="var(--accent-secondary)"
                    strokeWidth="2.2"
                    strokeDasharray="5 3"
                  />
                </svg>
                <span>Naive inflated path</span>
              </span>
            )}
            {showOracle && (
              <span className="inline-flex items-center gap-1.5 text-[var(--signal-pass)]">
                <span
                  className="inline-block h-[2px] w-4 bg-[var(--signal-pass)]"
                  aria-hidden="true"
                />
                <span>Oracle truth (VietQuant)</span>
              </span>
            )}
          </div>
          <span>1.00× baseline</span>
        </div>

        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Deterministic illustration for ${trap.label}: naive ${trap.metricName} is ${trap.naiveValue} and oracle truth is ${trap.oracleValue}.`}
        >
          <title>{`${trap.label} deterministic trajectory comparison`}</title>

          {chart.ticks.map((val) => {
            const y = chart.yOf(val)
            const isBase = Math.abs(val - 1) < 0.005
            return (
              <g key={val.toFixed(3)}>
                <line
                  x1={PAD_LEFT}
                  y1={y}
                  x2={SVG_W - PAD_RIGHT}
                  y2={y}
                  stroke={isBase ? 'var(--hairline-strong)' : 'var(--hairline)'}
                  strokeWidth={isBase ? 1.2 : 1}
                  strokeDasharray={isBase ? '3 3' : undefined}
                />
                <text
                  x={PAD_LEFT - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill={isBase ? 'var(--ink-secondary)' : 'var(--ink-muted)'}
                  fontSize="10"
                  fontFamily="var(--font-mono), monospace"
                >
                  {val.toFixed(2)}×
                </text>
              </g>
            )
          })}

          {mode === 'compare' && (
            <path d={chart.bandPath} fill="var(--accent-secondary-soft)" opacity="0.85" />
          )}

          {showNaive && (
            <>
              <path
                d={chart.naivePath}
                fill="none"
                stroke="var(--accent-secondary)"
                strokeWidth="2.2"
                strokeDasharray="6 3.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle
                cx={chart.endX}
                cy={chart.naiveEndY}
                r={4.2}
                fill="var(--accent-secondary)"
                stroke="var(--bg-recess)"
                strokeWidth="1.5"
              />
              <text
                x={chart.endX + 9}
                y={chart.adjNaiveY + 3.5}
                fill="var(--accent-secondary)"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="var(--font-mono), monospace"
              >
                {trap.naiveValue}
              </text>
            </>
          )}

          {showOracle && (
            <>
              <path
                d={chart.oraclePath}
                fill="none"
                stroke="var(--signal-pass)"
                strokeWidth="2.4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle
                cx={chart.endX}
                cy={chart.oracleEndY}
                r={4.2}
                fill="var(--signal-pass)"
                stroke="var(--bg-recess)"
                strokeWidth="1.5"
              />
              <text
                x={chart.endX + 9}
                y={chart.adjOracleY + 3.5}
                fill="var(--signal-pass)"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="var(--font-mono), monospace"
              >
                {trap.oracleValue}
              </text>
            </>
          )}

          <text
            x={PAD_LEFT}
            y={SVG_H - 8}
            fill="var(--ink-muted)"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            start
          </text>
          <text
            x={SVG_W - PAD_RIGHT}
            y={SVG_H - 8}
            textAnchor="end"
            fill="var(--ink-muted)"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            {trap.metricName === 'Final multiple'
              ? 'end (exact multiple)'
              : trap.metricName === 'Annual return'
                ? 'end (8y compounded)'
                : 'end (anchored metric)'}
          </text>
        </svg>

        <p className="mt-2 font-mono text-[10px] text-[var(--ink-muted)]">
          Deterministic illustration anchored to verified Trap Bench endpoints
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] border-l-2 border-l-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--accent-secondary)]">
            Naive · {trap.metricName}
          </div>
          <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[var(--ink-primary)]">
            {trap.naiveValue}
          </div>
        </div>

        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] border-l-2 border-l-[var(--signal-pass)] bg-[var(--signal-pass-soft)] p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--signal-pass)]">
            Oracle · {trap.metricName}
          </div>
          <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[var(--ink-primary)]">
            {trap.oracleValue}
          </div>
        </div>

        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Inflation gap &amp; VietQuant
          </div>
          <div className="mt-1 font-mono text-sm font-medium tabular-nums text-[var(--ink-primary)]">
            {trap.gapLabel}
          </div>
          <div className="mt-1 inline-flex items-center gap-1 rounded-[5px] border border-[var(--signal-pass)] bg-[var(--signal-pass-soft)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--signal-pass)]">
            {trap.vietquantVerdict}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Reported framework verdicts
        </div>
        <div className="flex flex-wrap gap-2">
          {trap.frameworks.map((fw) => {
            const chipClass =
              fw.status === 'caught'
                ? 'border-[var(--signal-pass)] bg-[var(--signal-pass-soft)] text-[var(--signal-pass)]'
                : fw.status === 'missed'
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                  : 'border-[var(--hairline-strong)] bg-[var(--bg-recess)] text-[var(--ink-muted)]'
            const statusLabel =
              fw.status === 'caught' ? 'Caught' : fw.status === 'missed' ? 'Missed' : 'N/A'
            return (
              <div
                key={fw.name}
                className={`inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-0.5 rounded-[6px] border px-2.5 py-1 font-mono text-[11px] tabular-nums ${chipClass}`}
              >
                <span className="font-medium text-[var(--ink-primary)]">{fw.name}</span>
                <span className="uppercase tracking-[0.05em]">{statusLabel}</span>
                <span className="text-[var(--ink-secondary)]">({fw.value})</span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
