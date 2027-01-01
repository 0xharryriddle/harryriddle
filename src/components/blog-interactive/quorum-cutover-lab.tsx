'use client'

import { useId, useMemo, useState } from 'react'

type CommitteeOption = {
  n: number
  f: number
  label: string
}

const COMMITTEES: readonly CommitteeOption[] = [
  { n: 4, f: 1, label: 'n = 4 (f = 1)' },
  { n: 7, f: 2, label: 'n = 7 (f = 2)' },
  { n: 10, f: 3, label: 'n = 10 (f = 3)' },
]

type PhaseSpec = {
  id: string
  step: number
  label: string
  invariant: string
  boundary: string
}

const PHASES: readonly PhaseSpec[] = [
  {
    id: 'shadow',
    step: 1,
    label: '1. Shadow',
    invariant: 'Target replays in shadow mode only; source remains the sole finalizer.',
    boundary: 'Single active finalizer (Source)',
  },
  {
    id: 'readiness',
    step: 2,
    label: '2. Readiness Lock',
    invariant: 'Durable readiness lock blocks old-generation source authorization before cutover.',
    boundary: 'Old-gen source auth halted',
  },
  {
    id: 'cutcert',
    step: 3,
    label: '3. CutCert',
    invariant:
      'n − f validators sign CutCert, excluding further source finalization while target stays disabled.',
    boundary: 'Both finalizers paused at anchor',
  },
  {
    id: 'manifest',
    step: 4,
    label: '4. Manifest & Fence',
    invariant:
      'n − f ManifestCert, local fence, and policy-bound FenceCert bind both engines to one cutover state.',
    boundary: 'Fence & manifest bound to anchor',
  },
  {
    id: 'provisional',
    step: 5,
    label: '5. Provisional Target',
    invariant:
      'Two-tier provisional finality lets the target advance under cutover authority while awaiting seal.',
    boundary: 'Provisional target active (reversible)',
  },
  {
    id: 'seal',
    step: 6,
    label: '6. Seal / Abort',
    invariant:
      'Certified seal finalizes handoff to target, or certified abort rolls back to the boundary anchor under a fresh source generation.',
    boundary: 'Single finalizer restored (Sealed or Aborted)',
  },
]

const SVG_SIZE = 320
const CX = SVG_SIZE / 2
const CY = SVG_SIZE / 2
const RING_R = 104
const NODE_R = 18

export function QuorumCutoverLab() {
  const headingId = useId()
  const qSliderId = useId()

  const [committeeIdx, setCommitteeIdx] = useState(1)
  const committee = COMMITTEES[committeeIdx] ?? COMMITTEES[1]
  const { n, f } = committee

  const minQ = f + 1
  const maxQ = n - f
  const [qRaw, setQRaw] = useState(maxQ)
  const q = Math.max(minQ, Math.min(maxQ, qRaw))

  const [phaseId, setPhaseId] = useState<string>('cutcert')
  const [partitionActive, setPartitionActive] = useState(false)

  const activePhase = PHASES.find((p) => p.id === phaseId) ?? PHASES[0]
  const honestOverlap = Math.max(0, 2 * q - n - f)
  const isSafe = honestOverlap >= 1
  const lowerBound = (n + f) / 2

  const handleCommitteeChange = (idx: number) => {
    const next = COMMITTEES[idx]
    if (!next) return
    setCommitteeIdx(idx)
    setQRaw(next.n - next.f)
  }

  const graph = useMemo(() => {
    const nodes = Array.from({ length: n }, (_, i) => {
      const angle = -Math.PI / 2 - ((f - 1) * ((2 * Math.PI) / n)) / 2 + (i * 2 * Math.PI) / n
      return {
        id: i,
        x: CX + RING_R * Math.cos(angle),
        y: CY + RING_R * Math.sin(angle),
        isByz: i < f,
      }
    })

    const q1 = new Set<number>()
    const q2 = new Set<number>()

    if (partitionActive) {
      // Worst-case adversary: place all f Byzantine nodes in BOTH quorums,
      // then pick disjoint honest arcs clockwise/counter-clockwise to minimize overlap.
      for (let i = 0; i < f; i += 1) {
        q1.add(i)
        q2.add(i)
      }
      const honestNeeded = q - f
      for (let i = 0; i < honestNeeded; i += 1) {
        q1.add(f + i)
        q2.add(n - 1 - i)
      }
    } else {
      // Cooperative view: honest validators anchor the overlap (no Byzantine equivocation).
      for (let i = 0; i < q; i += 1) {
        q1.add(f + (i % (n - f)))
      }
      for (let i = 0; i < q; i += 1) {
        q2.add(n - 1 - (i % (n - f)))
      }
      // If q > n - f (never true here) we would add Byzantine nodes; here q <= n - f.
    }

    const q1List = nodes.filter((node) => q1.has(node.id))
    const q2List = nodes.filter((node) => q2.has(node.id))
    const honestShared = nodes.filter((node) => !node.isByz && q1.has(node.id) && q2.has(node.id))
    const byzShared = nodes.filter((node) => node.isByz && q1.has(node.id) && q2.has(node.id))

    const polyPoints = (list: typeof nodes) =>
      list.map((node) => `${node.x.toFixed(1)},${node.y.toFixed(1)}`).join(' ')

    return {
      nodes,
      q1,
      q2,
      q1Poly: polyPoints(q1List),
      q2Poly: polyPoints(q2List),
      honestSharedCount: honestShared.length,
      byzSharedCount: byzShared.length,
    }
  }, [n, f, q, partitionActive])

  return (
    <section
      aria-labelledby={headingId}
      className="not-prose my-8 overflow-hidden rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--hairline)] pb-4">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          <span className="reg-mark" aria-hidden="true" />
          <span>Interactive lab · SAGE cutover quorum</span>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              id={headingId}
              className="font-editorial text-xl font-medium tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[1.35rem]"
            >
              Byzantine quorum intersection simulator
            </h3>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
              Bound: ({n} + {f}) / 2 = {lowerBound.toFixed(1)} &lt; q ≤ {maxQ}
            </p>
          </div>
          <fieldset
            className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
            aria-label="Committee size"
          >
            {COMMITTEES.map((opt, idx) => {
              const active = idx === committeeIdx
              return (
                <button
                  key={opt.n}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCommitteeChange(idx)}
                  className={`press-target rounded-[6px] border px-2.5 py-1 font-mono text-[11px] tabular-nums ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-text)]'
                      : 'border-[var(--hairline-strong)] bg-[var(--bg-recess)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </fieldset>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={qSliderId}
                className="font-mono text-[11px] text-[var(--ink-secondary)]"
              >
                Boundary quorum q
              </label>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-medium tabular-nums text-[var(--ink-primary)]">
                  q = {q}
                </span>
                <span
                  className={`rounded-[4px] border px-1.5 py-0.5 font-mono text-[10px] ${
                    q === maxQ
                      ? 'border-[var(--signal-pass)] bg-[var(--signal-pass-soft)] text-[var(--signal-pass)]'
                      : 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                  }`}
                >
                  {q === maxQ ? 'SAGE default' : 'Below n − f'}
                </span>
              </div>
            </div>
            <input
              id={qSliderId}
              type="range"
              min={minQ}
              max={maxQ}
              step={1}
              value={q}
              onChange={(e) => setQRaw(Number(e.target.value))}
              className="mt-2.5 h-1.5 w-full cursor-pointer accent-[var(--accent-primary)]"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
              <span>f + 1 = {minQ}</span>
              <span>n − f = {maxQ}</span>
            </div>
          </div>

          <button
            type="button"
            aria-pressed={partitionActive}
            onClick={() => setPartitionActive((prev) => !prev)}
            className={`press-target flex w-full items-center justify-between rounded-[8px] border px-3.5 py-2.5 text-left font-mono text-xs ${
              partitionActive
                ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]'
                : 'border-[var(--hairline-strong)] bg-[var(--bg-recess)] text-[var(--ink-primary)]'
            }`}
          >
            <span>Simulate Byzantine Partition</span>
            <span
              className={`rounded-[4px] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.06em] ${
                partitionActive
                  ? 'bg-[var(--accent-secondary)] text-[var(--bg-canvas)]'
                  : 'border border-[var(--hairline-strong)] text-[var(--ink-muted)]'
              }`}
            >
              {partitionActive ? 'Active' : 'Off'}
            </span>
          </button>

          <output
            className={`block rounded-[8px] border p-3 text-sm leading-snug ${
              isSafe
                ? 'border-[var(--signal-pass)] bg-[var(--signal-pass-soft)] text-[var(--ink-primary)]'
                : 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]'
            }`}
          >
            {isSafe ? (
              <>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--signal-pass)]">
                  SAFE
                </span>{' '}
                — <span className="tabular-nums font-medium">≥ {honestOverlap}</span> honest
                validator(s) locked in <span className="font-mono">Q1 ∩ Q2</span> (
                <span className="font-mono tabular-nums">
                  2·{q} − {n} − {f} = {2 * q - n - f}
                </span>
                ).
              </>
            ) : (
              <>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-secondary)]">
                  UNSAFE SPLIT-BRAIN
                </span>{' '}
                — <span className="tabular-nums font-medium">0</span> guaranteed honest overlap;
                Byzantine nodes can certify conflicting histories (
                <span className="font-mono tabular-nums">
                  2·{q} − {n} − {f} = {2 * q - n - f}
                </span>
                ).
              </>
            )}
          </output>

          <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
              Cutover protocol phase
            </div>
            <fieldset
              className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
              aria-label="SAGE cutover protocol phases"
            >
              {PHASES.map((phase) => {
                const active = phase.id === activePhase.id
                return (
                  <button
                    key={phase.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPhaseId(phase.id)}
                    className={`press-target rounded-[5px] border px-2 py-1 font-mono text-[10.5px] ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-text)]'
                        : 'border-[var(--hairline-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {phase.label}
                  </button>
                )
              })}
            </fieldset>
            <div className="mt-3 border-t border-[var(--hairline)] pt-2.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--accent-primary-text)]">
                {activePhase.boundary}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {activePhase.invariant}
              </p>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-recess)] p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-[var(--ink-muted)]">
            <span>
              {partitionActive
                ? 'Worst-case adversarial placement'
                : 'Honest cooperative placement'}
            </span>
            <span className="tabular-nums text-[var(--ink-primary)]">
              Honest Q1∩Q2: {graph.honestSharedCount}
              {partitionActive ? ` · Byz shared: ${graph.byzSharedCount}` : ''}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="mx-auto my-1 block h-auto w-full max-w-[320px]"
            role="img"
            aria-label={`Validator ring with n equals ${n}, f equals ${f} Byzantine nodes, quorum size q equals ${q}, showing ${graph.honestSharedCount} honest nodes in Q1 intersect Q2 (${partitionActive ? 'adversarial partition' : 'cooperative view'}).`}
          >
            <title>Validator ring showing Q1 and Q2 quorum intersection</title>

            <circle
              cx={CX}
              cy={CY}
              r={RING_R}
              fill="none"
              stroke="var(--hairline)"
              strokeWidth="1.2"
              strokeDasharray="3 4"
            />

            <polygon
              points={graph.q1Poly}
              fill="var(--accent-cobalt-soft)"
              stroke="var(--accent-cobalt)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon
              points={graph.q2Poly}
              fill="var(--accent-secondary-soft)"
              stroke="var(--accent-secondary)"
              strokeWidth="1.6"
              strokeDasharray="5 3"
              strokeLinejoin="round"
            />

            <text
              x={CX}
              y={CY - 8}
              textAnchor="middle"
              fill="var(--ink-muted)"
              fontSize="10"
              fontFamily="var(--font-mono), monospace"
            >
              PHASE {activePhase.step}/6
            </text>
            <text
              x={CX}
              y={CY + 10}
              textAnchor="middle"
              fill={isSafe ? 'var(--signal-pass)' : 'var(--accent-secondary)'}
              fontSize="12"
              fontWeight="600"
              fontFamily="var(--font-mono), monospace"
            >
              {graph.honestSharedCount} honest
            </text>
            <text
              x={CX}
              y={CY + 24}
              textAnchor="middle"
              fill="var(--ink-secondary)"
              fontSize="10"
              fontFamily="var(--font-mono), monospace"
            >
              in Q1 ∩ Q2
            </text>

            {graph.nodes.map((node) => {
              const inQ1 = graph.q1.has(node.id)
              const inQ2 = graph.q2.has(node.id)
              const isBoth = inQ1 && inQ2

              let fill = 'var(--bg-surface)'
              let stroke = 'var(--hairline-strong)'
              let textColor = 'var(--ink-secondary)'
              let dash: string | undefined

              if (node.isByz) {
                fill = isBoth ? 'var(--accent-secondary-soft)' : 'var(--bg-surface)'
                stroke = 'var(--accent-secondary)'
                textColor = 'var(--accent-secondary)'
                dash = '3 2'
              } else if (isBoth) {
                fill = 'var(--signal-pass-soft)'
                stroke = 'var(--signal-pass)'
                textColor = 'var(--signal-pass)'
              } else if (inQ1) {
                fill = 'var(--accent-cobalt-soft)'
                stroke = 'var(--accent-cobalt)'
                textColor = 'var(--accent-cobalt)'
              } else if (inQ2) {
                fill = 'var(--accent-secondary-soft)'
                stroke = 'var(--accent-secondary)'
                textColor = 'var(--accent-secondary)'
              }

              return (
                <g key={node.id}>
                  {isBoth && !node.isByz && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={NODE_R + 4.5}
                      fill="none"
                      stroke="var(--signal-pass)"
                      strokeWidth="1.2"
                      opacity="0.55"
                    />
                  )}
                  <circle cx={node.x} cy={node.y} r={NODE_R} fill="var(--bg-surface)" />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={NODE_R}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isBoth ? 2.2 : 1.5}
                    strokeDasharray={dash}
                  />
                  <text
                    x={node.x}
                    y={node.y + (node.isByz ? -1 : 3.5)}
                    textAnchor="middle"
                    fill={textColor}
                    fontSize={node.isByz ? '9.5' : '10'}
                    fontWeight="600"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {node.isByz ? `B${node.id + 1}` : `H${node.id - f + 1}`}
                  </text>
                  {node.isByz && (
                    <text
                      x={node.x}
                      y={node.y + 8.5}
                      textAnchor="middle"
                      fill="var(--ink-muted)"
                      fontSize="7"
                      fontFamily="var(--font-mono), monospace"
                    >
                      {isBoth ? '2×' : 'byz'}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 border-t border-[var(--hairline)] pt-2.5 font-mono text-[10px] text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)]"
                aria-hidden="true"
              />
              <span>Q1 source ({q})</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]"
                aria-hidden="true"
              />
              <span>Q2 target/conflict ({q})</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border-[1.5px] border-[var(--signal-pass)] bg-[var(--signal-pass-soft)]"
                aria-hidden="true"
              />
              <span>Honest lock</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-[var(--accent-secondary)]"
                aria-hidden="true"
              />
              <span>Byzantine ({f})</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
