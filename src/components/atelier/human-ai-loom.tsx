'use client'

import { Check } from 'lucide-react'

export interface LoomToken {
  id: 'token-oracle' | 'token-tla' | 'token-grpo'
  label: string
  sublabel: string
  receipt: string
  metric: string
  detailId: string
  tone: 'gold' | 'cobalt' | 'emerald'
}

export const LOOM_TOKENS: LoomToken[] = [
  {
    id: 'token-oracle',
    label: '15-Trap Oracle',
    sublabel: 'VietQuant',
    receipt: 'VietQuant · 15/15 leakage traps checked against independent oracles',
    metric: '0 deps',
    detailId: 'sys-vietquant',
    tone: 'gold',
  },
  {
    id: 'token-grpo',
    label: 'GRPO Trace',
    sublabel: 'Tread-Quant',
    receipt: 'Tread-Quant · 22.2% unseen traps (60/270), +7.8 pp vs raw',
    metric: 'GRPO',
    detailId: 'paper-tread-quant-2026',
    tone: 'cobalt',
  },
  {
    id: 'token-tla',
    label: 'TLA+ Proof',
    sublabel: 'SAGE',
    receipt: 'SAGE · bounded TLA+/TLC n-f CutCert authority boundary verified',
    metric: 'q = n−f',
    detailId: 'paper-sage-2026',
    tone: 'emerald',
  },
]

const TONE_DOT: Record<LoomToken['tone'], string> = {
  gold: '#C99422',
  cobalt: '#1D6FA5',
  emerald: '#1E7E4E',
}

export function LoomTokenChip({
  token,
  fed,
  onActivate,
}: {
  token: LoomToken
  fed: boolean
  onActivate: (tokenId: LoomToken['id']) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onActivate(token.id)}
      disabled={fed}
      aria-label={fed ? `${token.label} already verified` : `Feed ${token.label} to AI Companion`}
      className={`press-target flex min-h-14 w-full items-center gap-2 rounded-[9px] border px-2.5 py-2 text-left transition-[border-color,background-color] ${
        fed
          ? 'border-[var(--hairline)] bg-[var(--bg-recess)]'
          : 'border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-[0_3px_10px_rgba(11,18,30,0.06)] hover:border-[var(--accent-primary)]'
      }`}
    >
      <span
        aria-hidden="true"
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-[var(--bg-canvas)]"
      >
        {fed ? (
          <Check className="h-3 w-3 text-[var(--signal-pass)]" aria-hidden="true" />
        ) : (
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: TONE_DOT[token.tone] }}
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-sm font-medium leading-tight text-[var(--ink-primary)]">
          {token.label}
        </span>
        <span className="mt-0.5 block font-mono text-[11px] leading-snug text-[var(--ink-muted)]">
          {token.sublabel} · {token.metric}
        </span>
      </span>
    </button>
  )
}

export function HumanAILoomCard({
  fedIds,
  hoverActive,
  onInspectDetail,
  onReset,
}: {
  fedIds: LoomToken['id'][]
  hoverActive: boolean
  onInspectDetail: (detailId: string) => void
  onReset: () => void
}) {
  const count = fedIds.length
  const complete = count >= LOOM_TOKENS.length

  return (
    <div
      data-loom-target
      className={`w-full rounded-[12px] border p-4 transition-[border-color,background-color] duration-150 ${
        hoverActive
          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
          : complete
            ? 'border-[var(--hairline-gold)] bg-[var(--bg-surface)] shadow-[0_10px_30px_rgba(11,18,30,0.08)]'
            : 'border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-[0_8px_24px_rgba(11,18,30,0.05)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {/* Calm geometric AI Companion Automaton mark */}
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect
              x="2"
              y="2"
              width="28"
              height="28"
              rx="7"
              fill="var(--bg-recess)"
              stroke={complete ? 'var(--accent-secondary)' : 'var(--hairline-strong)'}
              strokeWidth="1.25"
            />
            <circle cx="12" cy="14" r="2" fill="var(--ink-primary)" />
            <circle cx="20" cy="14" r="2" fill="var(--ink-primary)" />
            <path
              d={
                complete
                  ? 'M11 20 Q16 24 21 20'
                  : hoverActive
                    ? 'M12 21 H20'
                    : 'M11.5 21 Q16 22.5 20.5 21'
              }
              stroke="var(--accent-primary)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <rect x="14.5" y="4" width="3" height="3" fill="var(--accent-primary)" />
          </svg>
          <div>
            <p className="font-serif text-lg font-medium leading-tight text-[var(--ink-primary)]">
              Human × AI Companion
            </p>
            <p
              aria-live="polite"
              className="mt-0.5 font-mono text-xs tabular-nums text-[var(--ink-muted)]"
            >
              {count}/{LOOM_TOKENS.length} evidence woven
            </p>
          </div>
        </div>

        {count > 0 ? (
          <button
            type="button"
            onClick={onReset}
            className="min-h-11 min-w-11 font-mono text-xs text-[var(--ink-secondary)] underline underline-offset-2 hover:text-[var(--ink-primary)]"
          >
            reset
          </button>
        ) : null}
      </div>

      {/* Brass & Prussian weave progress bar */}
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-recess)]">
        <div
          className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none"
          style={{
            transform: `scaleX(${count / LOOM_TOKENS.length})`,
            backgroundColor: complete ? 'var(--signal-pass)' : 'var(--accent-primary)',
          }}
        />
      </div>

      {count === 0 ? (
        <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
          Choose a token to see the evidence behind a project. Open its receipt for details.
        </p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {fedIds.map((id) => {
            const token = LOOM_TOKENS.find((t) => t.id === id)
            if (!token) return null
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={(event) => {
                    event.currentTarget.focus({ preventScroll: true })
                    onInspectDetail(token.detailId)
                  }}
                  className="flex w-full items-start gap-2 rounded-[6px] border border-[var(--hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-left transition-colors hover:border-[var(--accent-primary)]"
                >
                  <Check
                    className="mt-0.5 h-3 w-3 shrink-0 text-[var(--signal-pass)]"
                    aria-hidden="true"
                  />
                  <span className="text-sm leading-[1.4] text-[var(--ink-secondary)]">
                    {token.receipt}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {complete ? (
        <p className="mt-3 border-t border-[var(--hairline)] pt-2.5 text-sm leading-snug text-[var(--ink-primary)]">
          All three receipts are ready to explore.
        </p>
      ) : null}
    </div>
  )
}
