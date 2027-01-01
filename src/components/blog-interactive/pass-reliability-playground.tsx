'use client'

import { useId, useMemo, useState } from 'react'

type Preset = {
  id: string
  label: string
  p: number
}

const PRESETS: readonly Preset[] = [
  { id: 'fragile', label: 'Fragile prompt (p = 0.70)', p: 0.7 },
  { id: 'typical', label: 'Typical agent (p = 0.80)', p: 0.8 },
  { id: 'spec', label: 'Spec + gate (p = 0.95)', p: 0.95 },
]

function formatPct(value: number): string {
  const pct = value * 100
  if (pct >= 99.9 && pct < 100) return `${pct.toFixed(2)}%`
  if (pct > 0 && pct < 1) return `${pct.toFixed(2)}%`
  if (pct === 100) return '100.0%'
  if (pct === 0) return '0.0%'
  return `${pct.toFixed(1)}%`
}

const SVG_W = 640
const SVG_H = 248
const PAD_LEFT = 48
const PAD_RIGHT = 24
const PAD_TOP = 24
const PAD_BOTTOM = 38
const PLOT_W = SVG_W - PAD_LEFT - PAD_RIGHT
const PLOT_H = SVG_H - PAD_TOP - PAD_BOTTOM

function xForStep(step: number, maxStep: number): number {
  if (maxStep <= 1) return PAD_LEFT + PLOT_W / 2
  return PAD_LEFT + ((step - 1) / (maxStep - 1)) * PLOT_W
}

function yForProb(prob: number): number {
  const clamped = Math.max(0, Math.min(1, prob))
  return PAD_TOP + (1 - clamped) * PLOT_H
}

export function PassReliabilityPlayground() {
  const headingId = useId()
  const pId = useId()
  const kId = useId()
  const tId = useId()

  const [p, setP] = useState(0.8)
  const [k, setK] = useState(5)
  const [t, setT] = useState(20)

  const passAtK = 1 - (1 - p) ** k
  const passPowK = p ** k
  const chainProb = p ** t
  const ratio = passPowK > 0 ? passAtK / passPowK : Number.POSITIVE_INFINITY
  const deltaPp = (passAtK - passPowK) * 100

  const series = useMemo(() => {
    const points: Array<{
      j: number
      x: number
      atVal: number
      powVal: number
      yAt: number
      yPow: number
    }> = []
    for (let j = 1; j <= k; j += 1) {
      const atVal = 1 - (1 - p) ** j
      const powVal = p ** j
      points.push({
        j,
        x: xForStep(j, k),
        atVal,
        powVal,
        yAt: yForProb(atVal),
        yPow: yForProb(powVal),
      })
    }
    return points
  }, [p, k])

  const passAtPath = series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.yAt.toFixed(1)}`)
    .join(' ')
  const passPowPath = series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.yPow.toFixed(1)}`)
    .join(' ')
  const chainY = yForProb(chainProb)
  const lastPoint = series[series.length - 1]

  return (
    <section
      aria-labelledby={headingId}
      className="not-prose my-8 overflow-hidden rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--hairline)] pb-4">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          <span className="reg-mark" aria-hidden="true" />
          <span>Interactive lab · Reliability math</span>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h3
            id={headingId}
            className="font-editorial text-xl font-medium tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[1.35rem]"
          >
            pass@k vs pass^k vs unverified chains
          </h3>
          <fieldset
            className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
            aria-label="Reliability presets"
          >
            {PRESETS.map((preset) => {
              const active = Math.abs(p - preset.p) < 0.001
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setP(preset.p)}
                  className={`press-target rounded-[6px] border px-2.5 py-1 font-mono text-[11px] tabular-nums ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-text)]'
                      : 'border-[var(--hairline-strong)] bg-[var(--bg-recess)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </fieldset>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={pId} className="font-mono text-[11px] text-[var(--ink-secondary)]">
              Single-run reliability p
            </label>
            <span className="font-mono text-sm font-medium tabular-nums text-[var(--ink-primary)]">
              {p.toFixed(2)}
            </span>
          </div>
          <input
            id={pId}
            type="range"
            min={0.5}
            max={0.99}
            step={0.01}
            value={p}
            onChange={(e) => setP(Number(e.target.value))}
            className="mt-2.5 h-1.5 w-full cursor-pointer accent-[var(--accent-primary)]"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
            <span>0.50</span>
            <span>0.99</span>
          </div>
        </div>

        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={kId} className="font-mono text-[11px] text-[var(--ink-secondary)]">
              Trials k
            </label>
            <span className="font-mono text-sm font-medium tabular-nums text-[var(--ink-primary)]">
              {k}
            </span>
          </div>
          <input
            id={kId}
            type="range"
            min={1}
            max={12}
            step={1}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="mt-2.5 h-1.5 w-full cursor-pointer accent-[var(--accent-primary)]"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
            <span>1</span>
            <span>12</span>
          </div>
        </div>

        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={tId} className="font-mono text-[11px] text-[var(--ink-secondary)]">
              Unverified calls T
            </label>
            <span className="font-mono text-sm font-medium tabular-nums text-[var(--ink-primary)]">
              {t}
            </span>
          </div>
          <input
            id={tId}
            type="range"
            min={1}
            max={30}
            step={1}
            value={t}
            onChange={(e) => setT(Number(e.target.value))}
            className="mt-2.5 h-1.5 w-full cursor-pointer accent-[var(--accent-primary)]"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
            <span>1</span>
            <span>30</span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] border-l-2 border-l-[var(--signal-pass)] bg-[var(--signal-pass-soft)] p-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--signal-pass)]">
            pass@{k}
          </div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[var(--ink-primary)]">
            {formatPct(passAtK)}
          </div>
          <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            Generate &amp; verify with oracle
          </div>
        </div>

        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] border-l-2 border-l-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] p-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent-secondary)]">
            pass^{k}
          </div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[var(--ink-primary)]">
            {formatPct(passPowK)}
          </div>
          <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">All k runs succeed</div>
        </div>

        <div className="min-w-0 rounded-[8px] border border-[var(--hairline)] border-l-2 border-l-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] p-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent-cobalt)]">
            {t}-step chain
          </div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[var(--ink-primary)]">
            {formatPct(chainProb)}
          </div>
          <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            Unverified sequential calls
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--ink-secondary)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-[2px] w-4 bg-[var(--signal-pass)]"
                aria-hidden="true"
              />
              <span>pass@j (solid)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg width="16" height="4" aria-hidden="true" className="shrink-0">
                <line
                  x1="0"
                  y1="2"
                  x2="16"
                  y2="2"
                  stroke="var(--accent-secondary)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              </svg>
              <span>pass^j (dashed)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg width="16" height="4" aria-hidden="true" className="shrink-0">
                <line
                  x1="0"
                  y1="2"
                  x2="16"
                  y2="2"
                  stroke="var(--accent-cobalt)"
                  strokeWidth="1.5"
                  strokeDasharray="2 3"
                />
              </svg>
              <span className="tabular-nums">
                T={t} chain ({formatPct(chainProb)})
              </span>
            </span>
          </div>
          <span className="tabular-nums text-[var(--ink-muted)]">j = 1…{k}</span>
        </div>

        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Dual curve plot from j equals 1 to ${k} at p equals ${p.toFixed(2)}: pass at ${k} is ${formatPct(passAtK)}, pass to the power ${k} is ${formatPct(passPowK)}, and ${t}-step chain reliability is ${formatPct(chainProb)}.`}
        >
          <title>pass@j versus pass^j reliability curve</title>

          {[0, 0.5, 1].map((level) => {
            const y = yForProb(level)
            return (
              <g key={level}>
                <line
                  x1={PAD_LEFT}
                  y1={y}
                  x2={SVG_W - PAD_RIGHT}
                  y2={y}
                  stroke={level === 0 ? 'var(--hairline-strong)' : 'var(--hairline)'}
                  strokeWidth={level === 0 ? 1.2 : 1}
                />
                <text
                  x={PAD_LEFT - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--ink-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono), monospace"
                >
                  {Math.round(level * 100)}%
                </text>
              </g>
            )
          })}

          <line
            x1={PAD_LEFT}
            y1={chainY}
            x2={SVG_W - PAD_RIGHT}
            y2={chainY}
            stroke="var(--accent-cobalt)"
            strokeWidth="1.4"
            strokeDasharray="3 4"
            opacity="0.85"
          />

          {k > 1 && (
            <>
              <path
                d={passAtPath}
                fill="none"
                stroke="var(--signal-pass)"
                strokeWidth="2.4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={passPowPath}
                fill="none"
                stroke="var(--accent-secondary)"
                strokeWidth="2.2"
                strokeDasharray="6 4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </>
          )}

          {series.map((pt) => {
            const isCurrent = pt.j === k
            return (
              <g key={pt.j}>
                <line
                  x1={pt.x}
                  y1={PAD_TOP + PLOT_H}
                  x2={pt.x}
                  y2={PAD_TOP + PLOT_H + 5}
                  stroke="var(--hairline-strong)"
                  strokeWidth="1"
                />
                <text
                  x={pt.x}
                  y={PAD_TOP + PLOT_H + 20}
                  textAnchor="middle"
                  fill={isCurrent ? 'var(--ink-primary)' : 'var(--ink-muted)'}
                  fontWeight={isCurrent ? '600' : '400'}
                  fontSize="11"
                  fontFamily="var(--font-mono), monospace"
                >
                  {pt.j}
                </text>

                <circle
                  cx={pt.x}
                  cy={pt.yAt}
                  r={isCurrent ? 5.5 : 3}
                  fill={isCurrent ? 'var(--signal-pass)' : 'var(--bg-surface)'}
                  stroke="var(--signal-pass)"
                  strokeWidth={isCurrent ? 2 : 1.6}
                />
                <rect
                  x={pt.x - (isCurrent ? 4.5 : 2.5)}
                  y={pt.yPow - (isCurrent ? 4.5 : 2.5)}
                  width={isCurrent ? 9 : 5}
                  height={isCurrent ? 9 : 5}
                  rx="1"
                  fill={isCurrent ? 'var(--accent-secondary)' : 'var(--bg-surface)'}
                  stroke="var(--accent-secondary)"
                  strokeWidth={isCurrent ? 2 : 1.6}
                />
              </g>
            )
          })}

          {lastPoint && (
            <>
              <circle
                cx={lastPoint.x}
                cy={lastPoint.yAt}
                r={9}
                fill="none"
                stroke="var(--signal-pass)"
                strokeWidth="1.2"
                opacity="0.4"
              />
              <circle
                cx={lastPoint.x}
                cy={lastPoint.yPow}
                r={9}
                fill="none"
                stroke="var(--accent-secondary)"
                strokeWidth="1.2"
                opacity="0.4"
              />
            </>
          )}

          <text
            x={PAD_LEFT + PLOT_W / 2}
            y={SVG_H - 4}
            textAnchor="middle"
            fill="var(--ink-muted)"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            number of trials j
          </text>
        </svg>
      </div>

      <p className="mt-4 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
        {k === 1 ? (
          <>
            With a single attempt (<span className="font-mono tabular-nums">k = 1</span>),{' '}
            <span className="font-mono text-[var(--ink-primary)]">pass@1</span> and{' '}
            <span className="font-mono text-[var(--ink-primary)]">pass^1</span> collapse to{' '}
            <span className="font-mono tabular-nums text-[var(--ink-primary)]">{formatPct(p)}</span>
            ; increase <span className="font-mono">k</span> to see how an executable verifier turns
            repeated sampling into a recovery loop while an unverified{' '}
            <span className="font-mono tabular-nums">{t}</span>-step chain drops to{' '}
            <span className="font-mono tabular-nums text-[var(--ink-primary)]">
              {formatPct(chainProb)}
            </span>
            .
          </>
        ) : (
          <>
            At <span className="font-mono tabular-nums">p = {p.toFixed(2)}</span> over{' '}
            <span className="font-mono tabular-nums">{k}</span> trials, adding an executable
            verifier turns a{' '}
            <span className="font-mono tabular-nums text-[var(--accent-secondary)]">
              {formatPct(passPowK)}
            </span>{' '}
            all-must-succeed gamble into a{' '}
            <span className="font-mono tabular-nums text-[var(--signal-pass)]">
              {formatPct(passAtK)}
            </span>{' '}
            <span className="font-mono">pass@{k}</span> loop (+
            <span className="font-mono tabular-nums">{deltaPp.toFixed(1)} pp</span>
            {Number.isFinite(ratio) && ratio >= 1.2 ? (
              <>
                , <span className="font-mono tabular-nums">{ratio.toFixed(1)}×</span> higher
              </>
            ) : null}
            ), while an unverified <span className="font-mono tabular-nums">{t}</span>-step chain
            sinks to{' '}
            <span className="font-mono tabular-nums text-[var(--accent-cobalt)]">
              {formatPct(chainProb)}
            </span>
            .
          </>
        )}
      </p>
    </section>
  )
}
