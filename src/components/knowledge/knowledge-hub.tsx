'use client'

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Image as ImageIcon,
  Layers,
  Link2,
  Network,
  Play,
  Search,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import {
  KNOWLEDGE_TRACKS,
  type KnowledgeChapter,
  type KnowledgeTrackId,
} from '@/lib/knowledge-types'

export interface KnowledgeHubNote {
  slug: string
  code: string
  title: string
  chapterId: string
  chapterNumber: string
  chapterTitle: string
  track: KnowledgeTrackId
  tags: string[]
  summary: string
  readingMinutes: number
  simCount: number
  figureCount: number
  backlinkCount: number
}

export interface KnowledgeHubProps {
  totalNotes: number
  totalWords: number
  totalFigures: number
  totalSimulations: number
  totalLinks: number
  chapters: KnowledgeChapter[]
  notes: KnowledgeHubNote[]
}

const GATEWAY_SPECS: Array<{ code: string; eyebrow: string; hint: string }> = [
  {
    code: '200',
    eyebrow: 'Start Here',
    hint: 'Master map, 5-layer learning OS, and full study spine',
  },
  {
    code: '201',
    eyebrow: 'Math & Quant',
    hint: '7 core math pillars: calculus, linear algebra, stats, SDE, and optimization',
  },
  {
    code: '270',
    eyebrow: 'Quant Mastery',
    hint: 'Factor models, SVI vol surfaces, PIT data, DSR/PBO, and prediction markets',
  },
  {
    code: '220',
    eyebrow: 'Distributed',
    hint: 'Consensus, clocks, storage engines, and tail latency',
  },
  {
    code: '230',
    eyebrow: 'AI Systems',
    hint: 'Roofline physics, GPU kernels, inference, and scaling laws',
  },
  {
    code: '260',
    eyebrow: 'RL & Environments',
    hint: 'TD/DQN/SAC theory, FineEnvs architectures, verifiers, and multi-turn RL',
  },
]

function formatWordCount(words: number): string {
  if (words >= 1000) {
    return `~${Math.round(words / 1000)}k`
  }
  return String(words)
}

export function KnowledgeHub({
  totalNotes,
  totalWords,
  totalFigures,
  totalSimulations,
  totalLinks,
  chapters,
  notes,
}: KnowledgeHubProps) {
  const searchRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [activeTrack, setActiveTrack] = useState<'all' | KnowledgeTrackId>('all')
  const [selectedChapter, setSelectedChapter] = useState<string>('all')
  const [onlySim, setOnlySim] = useState(false)
  const [onlyFigure, setOnlyFigure] = useState(false)

  const gateways = useMemo(() => {
    const byCode = new Map<string, KnowledgeHubNote>()
    for (const note of notes) {
      if (note.code && !byCode.has(note.code)) {
        byCode.set(note.code, note)
      }
    }
    return GATEWAY_SPECS.map((spec) => {
      const note = byCode.get(spec.code)
      return note ? { ...spec, note } : null
    }).filter((item): item is NonNullable<typeof item> => item !== null)
  }, [notes])

  const availableChapters = useMemo(() => {
    if (activeTrack === 'all') return chapters
    return chapters.filter((chapter) => chapter.track === activeTrack)
  }, [chapters, activeTrack])

  const effectiveChapter = useMemo(() => {
    if (selectedChapter === 'all') return 'all'
    return availableChapters.some((ch) => ch.id === selectedChapter) ? selectedChapter : 'all'
  }, [availableChapters, selectedChapter])

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase()
    return notes.filter((note) => {
      if (activeTrack !== 'all' && note.track !== activeTrack) return false
      if (effectiveChapter !== 'all' && note.chapterId !== effectiveChapter) return false
      if (onlySim && note.simCount === 0) return false
      if (onlyFigure && note.figureCount === 0) return false
      if (!q) return true
      const haystack = [note.code, note.title, note.chapterTitle, note.summary, ...note.tags]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [notes, activeTrack, effectiveChapter, onlySim, onlyFigure, query])

  const groupedChapters = useMemo(() => {
    const noteMap = new Map<string, KnowledgeHubNote[]>()
    for (const note of filteredNotes) {
      const bucket = noteMap.get(note.chapterId)
      if (bucket) bucket.push(note)
      else noteMap.set(note.chapterId, [note])
    }
    return chapters
      .map((chapter) => ({
        chapter,
        items: noteMap.get(chapter.id) ?? [],
      }))
      .filter((group) => group.items.length > 0)
  }, [chapters, filteredNotes])

  const hasActiveFilters =
    query.trim().length > 0 ||
    activeTrack !== 'all' ||
    effectiveChapter !== 'all' ||
    onlySim ||
    onlyFigure

  function resetFilters() {
    setQuery('')
    setActiveTrack('all')
    setSelectedChapter('all')
    setOnlySim(false)
    setOnlyFigure(false)
    searchRef.current?.focus()
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 pb-20 pt-10 sm:px-6 lg:px-10 lg:pt-14">
      <header className="border-b border-[var(--hairline-strong)] pb-5">
        <p className="inline-flex items-center gap-2 font-mono text-[13px] text-[var(--ink-muted)]">
          <span className="reg-mark" aria-hidden="true" />
          Harry Learn Everything
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          Knowledge Vault
        </h1>
        <p className="mt-4 max-w-[66ch] text-base leading-7 text-[var(--ink-secondary)] sm:text-lg">
          First-principles monographs across math, quantitative research, low-latency exchange
          engineering, distributed AI systems, and fintech, with diagrams and interactive
          simulations.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 text-sm">
          <a
            href="#explorer-heading"
            className="inline-flex min-h-11 items-center gap-2 font-medium text-[var(--accent-primary-text)] hover:underline"
          >
            Browse all {totalNotes} notes
            <ArrowRight className="h-4 w-4 rotate-90" aria-hidden="true" />
          </a>
          <a
            href="/AGENTS-STUDY.md"
            className="inline-flex min-h-11 items-center text-[var(--ink-secondary)] hover:text-[var(--accent-primary-text)] hover:underline"
          >
            Agent study guide
          </a>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-4 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
          <span>{totalNotes} monographs</span>
          <span>{formatWordCount(totalWords)} words</span>
          <span>{totalFigures} vector figures</span>
          <span>{totalSimulations} simulations</span>
        </div>
      </header>

      {/* Three Tool Portals */}
      <section
        aria-label="Interactive study tools"
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <Link
          href="/knowledge/graph"
          className="press-target group flex min-w-0 flex-col justify-between rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent-primary)] sm:p-6"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-primary-text)]">
                <Network className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="tabular-nums">
                  {totalNotes} nodes · {totalLinks.toLocaleString()} links
                </span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary-text)]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-3 font-serif text-2xl font-medium leading-tight tracking-[-0.015em] text-[var(--ink-primary)]">
              Obsidian Knowledge Graph
            </h2>
            <p className="mt-2 text-base leading-7 text-[var(--ink-secondary)]">
              Explore the full web of wikilinks, tags, systems, and essays with local 1-hop/2-hop
              isolation.
            </p>
          </div>
        </Link>

        <Link
          href="/knowledge/lab"
          className="press-target group flex min-w-0 flex-col justify-between rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent-primary)] sm:p-6"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-primary-text)]">
                <Play className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="tabular-nums">{totalSimulations} offline simulations</span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary-text)]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-3 font-serif text-2xl font-medium leading-tight tracking-[-0.015em] text-[var(--ink-primary)]">
              Interactive Visual Lab
            </h2>
            <p className="mt-2 text-base leading-7 text-[var(--ink-secondary)]">
              Adjust parameters and see how queues, consensus clocks, order books, and RL objectives
              respond.
            </p>
          </div>
        </Link>

        <Link
          href="/knowledge/figures"
          className="press-target group flex min-w-0 flex-col justify-between rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent-primary)] sm:p-6"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-primary-text)]">
                <ImageIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="tabular-nums">{totalFigures} deterministic SVGs</span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary-text)]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-3 font-serif text-2xl font-medium leading-tight tracking-[-0.015em] text-[var(--ink-primary)]">
              Vector Schematics Gallery
            </h2>
            <p className="mt-2 text-base leading-7 text-[var(--ink-secondary)]">
              Zoom into a diagram, then follow its links to the companion monograph and simulation.
            </p>
          </div>
        </Link>
      </section>

      {/* Starting Gateways */}
      {gateways.length > 0 ? (
        <section aria-labelledby="gateways-heading" className="mt-12">
          <div className="section-heading">
            <h2 id="gateways-heading" className="font-serif text-2xl font-medium">
              Starting points
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {gateways.map(({ code, eyebrow, hint, note }) => (
              <Link
                key={note.slug}
                href={`/knowledge/${note.slug}`}
                className="press-target group flex min-w-0 flex-col justify-between rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--hairline-strong)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[13px] text-[var(--ink-muted)]">
                    <span>{eyebrow}</span>
                    <span className="tabular-nums">Note {code}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-medium leading-snug text-[var(--ink-primary)] [overflow-wrap:anywhere] group-hover:text-[var(--accent-primary-text)]">
                    {note.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-[var(--ink-secondary)]">{hint}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 font-mono text-[13px] text-[var(--ink-muted)] group-hover:text-[var(--accent-primary-text)]">
                  <span className="tabular-nums">{note.readingMinutes} min read</span>
                  <ArrowRight
                    className="folio-arrow h-3 w-3 shrink-0"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Instant Explorer */}
      <section aria-labelledby="explorer-heading" className="mt-14">
        <h2
          id="explorer-heading"
          tabIndex={-1}
          className="mb-5 scroll-mt-24 font-serif text-2xl font-medium text-[var(--ink-primary)]"
        >
          Index explorer
        </h2>

        {/* Search + Controls */}
        <div className="flex flex-col gap-3">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--ink-muted)]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <label htmlFor="knowledge-search" className="sr-only">
              Search monographs by title, code, or tag
            </label>
            <input
              id="knowledge-search"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, code, or tag"
              className="h-11 w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-surface)] pl-10 pr-12 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  searchRef.current?.focus()
                }}
                aria-label="Clear search query"
                className="press-target absolute right-0 flex h-11 w-11 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* 6 Macro-Track Filter Tabs */}
          <fieldset className="flex min-w-0 flex-wrap items-center gap-1.5">
            <legend className="sr-only">Filter monographs by track</legend>
            <button
              type="button"
              aria-pressed={activeTrack === 'all'}
              onClick={() => {
                setActiveTrack('all')
                setSelectedChapter('all')
              }}
              className={`press-target min-h-11 rounded-[6px] border px-3 text-sm font-medium ${
                activeTrack === 'all'
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              All tracks
            </button>
            {KNOWLEDGE_TRACKS.map((track) => {
              const isActive = activeTrack === track.id
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={isActive}
                  title={track.description}
                  onClick={() => {
                    setActiveTrack(track.id)
                    setSelectedChapter('all')
                  }}
                  className={`press-target min-h-11 rounded-[6px] border px-3 text-sm font-medium ${
                    isActive
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {track.label}
                </button>
              )
            })}
          </fieldset>

          {/* Secondary Filter Bar: Chapter Select + Media Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full min-w-0 lg:w-auto lg:flex-1">
              <label htmlFor="knowledge-chapter-select" className="sr-only">
                Filter by chapter
              </label>
              <select
                id="knowledge-chapter-select"
                value={effectiveChapter}
                onChange={(event) => setSelectedChapter(event.target.value)}
                className="h-11 w-full min-w-0 max-w-full rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-2 text-base text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
              >
                <option value="all">All chapters ({availableChapters.length})</option>
                {availableChapters.map((chapter) => (
                  <option key={chapter.id} value={chapter.id}>
                    {chapter.number} — {chapter.title} ({chapter.noteCount})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              aria-pressed={onlySim}
              onClick={() => setOnlySim((prev) => !prev)}
              className={`press-target inline-flex min-h-11 items-center gap-1.5 rounded-md border px-2 text-sm font-medium sm:px-3 ${
                onlySim
                  ? 'border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]'
                  : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Play className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Has simulation</span>
            </button>

            <button
              type="button"
              aria-pressed={onlyFigure}
              onClick={() => setOnlyFigure((prev) => !prev)}
              className={`press-target inline-flex min-h-11 items-center gap-1.5 rounded-md border px-2 text-sm font-medium sm:px-3 ${
                onlyFigure
                  ? 'border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]'
                  : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Layers className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Has figure</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-[var(--hairline)] pb-2">
            <output
              aria-live="polite"
              className="font-mono text-[13px] tabular-nums text-[var(--ink-muted)]"
            >
              {filteredNotes.length} of {totalNotes} notes
            </output>
            <button
              type="button"
              disabled={!hasActiveFilters && !query}
              onClick={resetFilters}
              className="press-target min-h-11 text-sm text-[var(--accent-primary-text)] underline-offset-4 hover:underline disabled:text-[var(--ink-muted)] disabled:no-underline"
            >
              Reset filters
            </button>
          </div>
        </div>

        {/* Grouped Chapter Results */}
        {groupedChapters.length === 0 ? (
          <div className="border-b border-[var(--hairline)] py-12 text-center">
            <BookOpen
              className="mx-auto h-6 w-6 text-[var(--ink-muted)]"
              strokeWidth={1.4}
              aria-hidden="true"
            />
            <p className="mt-3 text-base text-[var(--ink-secondary)]">
              No monographs match these filters. Try a broader search or reset the filters.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-10">
            {groupedChapters.map(({ chapter, items }) => (
              <div key={chapter.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline-strong)] pb-2">
                  <h3 className="flex items-baseline gap-2.5 font-serif text-xl font-medium text-[var(--ink-primary)] [overflow-wrap:anywhere]">
                    <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {chapter.number}
                    </span>
                    <span>{chapter.title}</span>
                  </h3>
                  <span className="font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
                    {items.length} {items.length === 1 ? 'note' : 'notes'}
                  </span>
                </div>

                <ul className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
                  {items.map((note) => (
                    <li key={note.slug}>
                      <Link
                        href={`/knowledge/${note.slug}`}
                        className="group flex flex-col gap-2 py-4 transition-colors hover:bg-[var(--bg-recess)] md:flex-row md:items-center md:gap-4 md:px-2"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                          <span className="w-10 shrink-0 pt-1 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
                            {note.code || '—'}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-serif text-lg font-medium leading-snug text-[var(--ink-primary)] [overflow-wrap:anywhere] group-hover:text-[var(--accent-primary-text)]">
                              {note.title}
                            </p>
                            {note.summary ? (
                              <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--ink-secondary)] [overflow-wrap:anywhere]">
                                {note.summary}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-3 pl-[52px] font-mono text-[13px] tabular-nums text-[var(--ink-muted)] md:pl-0">
                          {note.simCount > 0 ? (
                            <span className="text-[var(--accent-cobalt)]">sim</span>
                          ) : null}
                          {note.figureCount > 0 ? (
                            <span className="text-[var(--accent-primary-text)]">fig</span>
                          ) : null}
                          {note.backlinkCount > 0 ? (
                            <span
                              className="inline-flex items-center gap-0.5"
                              title={`${note.backlinkCount} incoming references`}
                            >
                              <Link2
                                className="h-3 w-3 shrink-0"
                                strokeWidth={1.6}
                                aria-hidden="true"
                              />
                              <span>{note.backlinkCount}</span>
                              <span className="sr-only">backlinks</span>
                            </span>
                          ) : null}
                          <span>{note.readingMinutes} min</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
