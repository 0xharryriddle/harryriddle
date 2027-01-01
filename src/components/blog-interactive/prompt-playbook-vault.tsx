'use client'

import { ArrowUpRight, Check, Copy, Search, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  PROMPT_PATTERNS,
  PROMPT_USE_CASES,
  type PromptPattern,
  type PromptUseCaseId,
} from '@/data/promptPlaybook'

const USE_CASE_LABELS: Record<PromptUseCaseId, string> = PROMPT_USE_CASES.reduce(
  (acc, item) => {
    acc[item.id] = item.label
    return acc
  },
  {} as Record<PromptUseCaseId, string>,
)

function copyWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackExecCopy(text))
  }
  return Promise.resolve(fallbackExecCopy(text))
}

function fallbackExecCopy(text: string): boolean {
  if (typeof document === 'undefined') return false
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', 'true')
  area.style.position = 'fixed'
  area.style.top = '-9999px'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let copied = false
  try {
    copied = document.execCommand('copy')
  } catch {
    copied = false
  }
  document.body.removeChild(area)
  return copied
}

function PromptCard({
  item,
  copied,
  onCopy,
  onSelectTag,
}: {
  item: PromptPattern
  copied: boolean
  onCopy: (item: PromptPattern) => void
  onSelectTag: (tag: string) => void
}) {
  const isExternal = item.sourceUrl.startsWith('http')

  return (
    <article
      id={`prompt-${item.id}`}
      className="min-w-0 rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] p-4 sm:p-5"
    >
      {/* Metadata row */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 font-mono text-xs text-[var(--ink-muted)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[var(--accent-primary-text)]">{USE_CASE_LABELS[item.useCase]}</span>
          <span aria-hidden="true">·</span>
          <span
            className={`rounded border px-1.5 py-0.5 text-[11px] leading-none ${
              item.fidelity === 'verbatim'
                ? 'border-[var(--signal-pass)] bg-[var(--signal-pass-soft)] text-[var(--signal-pass)]'
                : 'border-[var(--hairline-strong)] bg-[var(--bg-recess)] text-[var(--ink-secondary)]'
            }`}
          >
            {item.fidelity === 'verbatim' ? 'Verbatim' : 'Workflow template'}
          </span>
        </div>

        <a
          href={item.sourceUrl}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="inline-flex items-center gap-1 text-[var(--accent-cobalt)] hover:underline"
        >
          <span>
            {item.author} ({item.handle})
          </span>
          <ArrowUpRight className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
        </a>
      </div>

      {/* Title */}
      <h4 className="mt-2.5 font-serif text-lg font-medium leading-snug text-[var(--ink-primary)] [overflow-wrap:anywhere]">
        {item.title}
      </h4>
      <p className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
        {item.role} · {item.dateLabel}
      </p>

      {/* Copyable prompt block */}
      <div className="relative mt-3 flex flex-col-reverse gap-2 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-recess)] p-3.5 sm:block sm:pr-24">
        <pre className="m-0 overflow-x-auto whitespace-pre-wrap break-words border-0 bg-transparent p-0 font-mono text-[13px] leading-relaxed text-[var(--ink-primary)] shadow-none">
          {item.prompt}
        </pre>
        <button
          type="button"
          onClick={() => onCopy(item)}
          aria-label={copied ? `Copied prompt: ${item.title}` : `Copy prompt: ${item.title}`}
          className={`press-target inline-flex min-h-8 items-center gap-1.5 self-end rounded-md border px-2.5 font-mono text-xs font-medium transition-colors sm:absolute sm:right-2.5 sm:top-2.5 ${
            copied
              ? 'border-[var(--signal-pass)] bg-[var(--signal-pass-soft)] text-[var(--signal-pass)]'
              : 'border-[var(--hairline-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Engineering commentary */}
      <dl className="mt-3 space-y-1.5 text-sm leading-6 text-[var(--ink-secondary)]">
        <div>
          <dt className="inline font-medium text-[var(--ink-primary)]">Why it works: </dt>
          <dd className="inline">{item.mechanism}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-[var(--ink-primary)]">Where it breaks: </dt>
          <dd className="inline">{item.whenItFails}</dd>
        </div>
      </dl>

      {/* Tags */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {item.tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onSelectTag(tag)}
            className="rounded border border-[var(--hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
          >
            #{tag}
          </button>
        ))}
      </div>
    </article>
  )
}

export function PromptPlaybookVault() {
  const headingId = useId()
  const searchId = useId()
  const [query, setQuery] = useState('')
  const [activeUseCase, setActiveUseCase] = useState<'all' | PromptUseCaseId>('all')
  const [verbatimOnly, setVerbatimOnly] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [liveMsg, setLiveMsg] = useState('')
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const countsByUseCase = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const item of PROMPT_PATTERNS) {
      counts[item.useCase] = (counts[item.useCase] ?? 0) + 1
    }
    return counts
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PROMPT_PATTERNS.filter((item) => {
      if (activeUseCase !== 'all' && item.useCase !== activeUseCase) return false
      if (verbatimOnly && item.fidelity !== 'verbatim') return false
      if (!q) return true
      const hay = [
        item.title,
        item.author,
        item.handle,
        item.role,
        USE_CASE_LABELS[item.useCase],
        item.prompt,
        item.mechanism,
        item.whenItFails,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [query, activeUseCase, verbatimOnly])

  const handleCopy = async (item: PromptPattern) => {
    const ok = await copyWithFallback(item.prompt)
    if (!ok) return
    setCopiedId(item.id)
    setLiveMsg(`Copied prompt: ${item.title}`)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setCopiedId(null)
      setLiveMsg('')
    }, 1600)
  }

  const resetFilters = () => {
    setQuery('')
    setActiveUseCase('all')
    setVerbatimOnly(false)
  }

  const activeMeta =
    activeUseCase === 'all'
      ? null
      : (PROMPT_USE_CASES.find((entry) => entry.id === activeUseCase) ?? null)

  return (
    <section
      aria-labelledby={headingId}
      className="not-prose my-8 rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline)] pb-4">
        <div>
          <p className="font-mono text-xs text-[var(--accent-primary-text)]">
            Living Field Manual · Practitioner Prompts
          </p>
          <h3
            id={headingId}
            className="mt-1 font-serif text-2xl font-medium tracking-[-0.015em] text-[var(--ink-primary)]"
          >
            Interactive Prompt Vault
          </h3>
        </div>
        <output
          aria-live="polite"
          className="font-mono text-xs tabular-nums text-[var(--ink-muted)]"
        >
          Showing {filtered.length} of {PROMPT_PATTERNS.length} prompts · {PROMPT_USE_CASES.length}{' '}
          use cases
        </output>
      </div>

      {/* Screen-reader copy status */}
      <span className="sr-only" aria-live="polite">
        {liveMsg}
      </span>

      {/* Search & verbatim toggle */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <label htmlFor={searchId} className="sr-only">
            Search prompts by author, handle, use case, or keyword
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search author, tag, or keyword"
            className="h-10 w-full rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] pl-9 pr-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear prompt search"
              className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          aria-pressed={verbatimOnly}
          onClick={() => setVerbatimOnly((v) => !v)}
          className={`press-target inline-flex h-10 shrink-0 items-center justify-center rounded-md border px-3 font-mono text-xs font-medium transition-colors ${
            verbatimOnly
              ? 'border-[var(--signal-pass)] bg-[var(--signal-pass-soft)] text-[var(--signal-pass)]'
              : 'border-[var(--hairline-strong)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
          }`}
        >
          Verbatim only
        </button>
      </div>

      {/* Use-case pills */}
      <fieldset className="mt-3 min-w-0 border-0 p-0">
        <legend className="sr-only">Filter prompts by use case</legend>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={activeUseCase === 'all'}
            onClick={() => setActiveUseCase('all')}
            className={`press-target min-h-8 rounded-md border px-2.5 font-mono text-xs transition-colors ${
              activeUseCase === 'all'
                ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
            }`}
          >
            All ({PROMPT_PATTERNS.length})
          </button>
          {PROMPT_USE_CASES.map((uc) => {
            const isActive = activeUseCase === uc.id
            return (
              <button
                key={uc.id}
                type="button"
                aria-pressed={isActive}
                title={uc.shortDescription}
                onClick={() => setActiveUseCase(uc.id)}
                className={`press-target min-h-8 rounded-md border px-2.5 font-mono text-xs transition-colors ${
                  isActive
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {uc.label} ({countsByUseCase[uc.id] ?? 0})
              </button>
            )
          })}
        </div>
      </fieldset>

      {activeMeta ? (
        <p className="mt-2.5 text-sm text-[var(--ink-secondary)]">{activeMeta.shortDescription}</p>
      ) : null}

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="mt-5 rounded-[10px] border border-dashed border-[var(--hairline-strong)] bg-[var(--bg-canvas)] p-8 text-center">
          <p className="text-sm text-[var(--ink-secondary)]">
            No prompts match your current search and filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="press-target mt-3 inline-flex min-h-9 items-center rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 font-mono text-xs font-medium text-[var(--accent-primary-text)] hover:border-[var(--accent-primary)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {filtered.map((item) => (
            <PromptCard
              key={item.id}
              item={item}
              copied={copiedId === item.id}
              onCopy={handleCopy}
              onSelectTag={(tag) => setQuery(tag)}
            />
          ))}
        </div>
      )}

      <p className="mt-4 border-t border-[var(--hairline)] pt-3 font-mono text-[11px] leading-relaxed text-[var(--ink-muted)]">
        <strong className="font-medium text-[var(--ink-secondary)]">Fidelity note:</strong>{' '}
        <span className="text-[var(--signal-pass)]">Verbatim</span> entries preserve exact published
        wording from X/essays;{' '}
        <span className="text-[var(--ink-secondary)]">Workflow template</span> entries are
        copy-pasteable prompts synthesized from the author’s public engineering notes.
      </p>
    </section>
  )
}
