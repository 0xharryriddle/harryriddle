'use client'

import { X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LinkBrandIcon } from '@/components/brand-icons'
import type { Paper } from '@/data/papers'

type FilterKey = 'all' | 'selected' | 'ai-quant' | 'formal-systems'

const filterChips: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'selected', label: 'Selected' },
  { key: 'ai-quant', label: 'AI & Quant' },
  { key: 'formal-systems', label: 'Formal Systems' },
]

function matchesCategory(paper: Paper, filter: FilterKey): boolean {
  if (filter === 'all') return true
  if (filter === 'selected') return paper.selected
  if (filter === 'ai-quant') return paper.category === 'ai-quant'
  return paper.category === 'systems'
}

export function PublicationsList({ papers }: { papers: Paper[] }) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [firstAuthorOnly, setFirstAuthorOnly] = useState(false)
  const [openAbstracts, setOpenAbstracts] = useState<Record<string, boolean>>({})
  const [openBibtex, setOpenBibtex] = useState<Record<string, boolean>>({})
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [lightboxPaper, setLightboxPaper] = useState<Paper | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!lightboxPaper) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxPaper(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxPaper])

  const filteredPapers = useMemo(() => {
    return papers.filter((paper) => {
      if (firstAuthorOnly && !paper.firstAuthor) return false
      return matchesCategory(paper, activeFilter)
    })
  }, [papers, activeFilter, firstAuthorOnly])

  function toggleAbstract(id: string) {
    setOpenAbstracts((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function toggleBibtex(id: string) {
    setOpenBibtex((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  async function handleCopyBibtex(paper: Paper) {
    if (!paper.bibtex) return

    let didCopy = false
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(paper.bibtex)
        didCopy = true
      }
    } catch {
      didCopy = false
    }

    if (!didCopy) {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = paper.bibtex
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        didCopy = document.execCommand('copy')
        document.body.removeChild(textarea)
      } catch {
        didCopy = false
      }
    }

    if (didCopy) {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      setCopiedId(paper.id)
      copyTimerRef.current = setTimeout(() => {
        setCopiedId(null)
      }, 1600)
    }
  }

  return (
    <div>
      {/* Single-row compact filter bar */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] pb-4">
        <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
          <legend className="sr-only">Filter manuscripts by topic</legend>
          {filterChips.map((chip) => {
            const isActive = activeFilter === chip.key
            return (
              <button
                key={chip.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(chip.key)}
                className={`press-target h-8 rounded-[6px] border px-2.5 text-xs font-medium ${
                  isActive
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {chip.label}
              </button>
            )
          })}
        </fieldset>

        <button
          type="button"
          aria-pressed={firstAuthorOnly}
          onClick={() => setFirstAuthorOnly((prev) => !prev)}
          className={`press-target h-8 shrink-0 rounded-[6px] border px-2.5 text-xs font-medium ${
            firstAuthorOnly
              ? 'border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]'
              : 'border-[var(--hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
          }`}
        >
          First author
        </button>
      </div>

      {filteredPapers.length === 0 ? (
        <div className="border-b border-[var(--hairline)] py-8 text-sm text-[var(--ink-secondary)]">
          <p>No manuscripts match the selected filters.</p>
          <button
            type="button"
            onClick={() => {
              setActiveFilter('all')
              setFirstAuthorOnly(false)
            }}
            className="prose-link mt-2 text-xs"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
          {filteredPapers.map((paper) => {
            const isAbstractOpen = Boolean(openAbstracts[paper.id])
            const isBibtexOpen = Boolean(openBibtex[paper.id])
            const isCopied = copiedId === paper.id

            return (
              <article id={paper.id} key={paper.id} className="scroll-mt-24 py-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
                  <div className="w-full shrink-0 sm:w-36">
                    <button
                      type="button"
                      onClick={() => setLightboxPaper(paper)}
                      aria-label={`Inspect full schematic diagram for ${paper.title}`}
                      className="press-target group block w-full overflow-hidden rounded-[8px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-1.5 text-left transition-colors hover:border-[var(--accent-primary)]"
                    >
                      <Image
                        src={paper.figure}
                        alt={`${paper.title} schematic diagram`}
                        width={240}
                        height={152}
                        loading="eager"
                        unoptimized
                        className="aspect-[240/152] w-full object-contain"
                      />
                    </button>
                    <p className="mt-1.5 text-center font-mono text-[10px] text-[var(--ink-muted)]">
                      Click figure to inspect
                    </p>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-[1.125rem] font-medium leading-snug tracking-[-0.01em] text-[var(--ink-primary)]">
                      {paper.title}
                    </h3>

                    <p className="mt-1.5 text-sm leading-6 text-[var(--ink-secondary)]">
                      {paper.authors.map((author, index) => (
                        <span key={author}>
                          {index > 0 ? ', ' : ''}
                          <span
                            className={
                              author === 'Nguyen Thai Cong'
                                ? 'font-medium text-[var(--ink-primary)]'
                                : undefined
                            }
                          >
                            {author}
                          </span>
                        </span>
                      ))}
                    </p>

                    <p className="mt-1 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {paper.venue} · {paper.status} · {paper.year}
                      {paper.award ? ` · ${paper.award}` : ''}
                    </p>

                    {paper.description ? (
                      <p className="mt-2.5 text-[0.9375rem] leading-6 text-[var(--ink-secondary)]">
                        {paper.description}
                      </p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs">
                      {paper.url ? (
                        <a
                          href={paper.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prose-link inline-flex items-center gap-1 font-medium"
                        >
                          <LinkBrandIcon href={paper.url} className="h-3 w-3 shrink-0" />
                          <span>Paper</span>
                        </a>
                      ) : null}
                      {paper.preprintUrl ? (
                        <a
                          href={paper.preprintUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prose-link inline-flex items-center gap-1 font-medium"
                        >
                          <LinkBrandIcon href={paper.preprintUrl} className="h-3 w-3 shrink-0" />
                          <span>Preprint</span>
                        </a>
                      ) : null}
                      {paper.codeUrl ? (
                        <a
                          href={paper.codeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prose-link inline-flex items-center gap-1 font-medium"
                        >
                          <LinkBrandIcon href={paper.codeUrl} className="h-3 w-3 shrink-0" />
                          <span>Code</span>
                        </a>
                      ) : null}
                      {paper.datasetUrl ? (
                        <a
                          href={paper.datasetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prose-link inline-flex items-center gap-1 font-medium"
                        >
                          <LinkBrandIcon href={paper.datasetUrl} className="h-3 w-3 shrink-0" />
                          <span>Dataset</span>
                        </a>
                      ) : null}
                      {paper.projectUrl ? (
                        <a
                          href={paper.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prose-link inline-flex items-center gap-1 font-medium"
                        >
                          <LinkBrandIcon href={paper.projectUrl} className="h-3 w-3 shrink-0" />
                          <span>Project</span>
                        </a>
                      ) : null}
                      {paper.abstract ? (
                        <button
                          type="button"
                          aria-expanded={isAbstractOpen}
                          aria-controls={`abstract-${paper.id}`}
                          onClick={() => toggleAbstract(paper.id)}
                          className="press-target text-[var(--ink-secondary)] hover:text-[var(--accent-cobalt)]"
                        >
                          [Abstract]
                        </button>
                      ) : null}
                      {paper.bibtex ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopyBibtex(paper)}
                            className="press-target inline-grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--accent-cobalt)]"
                          >
                            <span
                              className={`col-start-1 row-start-1 transition-[opacity,filter,transform] duration-[160ms] ease-[var(--ease-out,cubic-bezier(0.23,1,0.32,1))] motion-reduce:transition-none ${
                                isCopied
                                  ? 'pointer-events-none scale-[0.98] opacity-0 blur-[2px]'
                                  : 'scale-100 opacity-100 blur-0'
                              }`}
                            >
                              [Copy BibTeX]
                            </span>
                            <span
                              aria-live="polite"
                              className={`col-start-1 row-start-1 text-[var(--signal-pass)] transition-[opacity,filter,transform] duration-[160ms] ease-[var(--ease-out,cubic-bezier(0.23,1,0.32,1))] motion-reduce:transition-none ${
                                isCopied
                                  ? 'scale-100 opacity-100 blur-0'
                                  : 'pointer-events-none scale-[0.98] opacity-0 blur-[2px]'
                              }`}
                            >
                              [Copied]
                            </span>
                          </button>
                          <button
                            type="button"
                            aria-expanded={isBibtexOpen}
                            aria-controls={`bibtex-${paper.id}`}
                            onClick={() => toggleBibtex(paper.id)}
                            className="press-target text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                          >
                            [BibTeX]
                          </button>
                        </>
                      ) : null}
                    </div>

                    {paper.abstract && isAbstractOpen ? (
                      <div
                        id={`abstract-${paper.id}`}
                        className="panel-enter mt-3 border-l-2 border-[var(--hairline-strong)] pl-4 text-sm leading-6 text-[var(--ink-secondary)]"
                      >
                        {paper.abstract}
                      </div>
                    ) : null}

                    {paper.bibtex && isBibtexOpen ? (
                      <div id={`bibtex-${paper.id}`} className="panel-enter mt-3">
                        <pre className="overflow-x-auto rounded-[4px] border border-[var(--hairline-strong)] bg-[var(--code-bg)] p-3 font-mono text-xs leading-5 text-[#EFECE4]">
                          <code>{paper.bibtex}</code>
                        </pre>
                      </div>
                    ) : null}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Lightbox Modal for High-Legibility Schematic Inspection */}
      {lightboxPaper ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
        >
          <button
            type="button"
            aria-label="Close figure preview"
            onClick={() => setLightboxPaper(null)}
            className="fixed inset-0 cursor-default bg-[#070B11]/78"
          />
          <div className="panel-enter relative z-10 w-full max-w-2xl rounded-[14px] border border-[#0E1624]/25 bg-[#FDFCF9] p-5 text-[#0E1624] shadow-[0_24px_64px_rgba(0,0,0,0.38)] sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#0E1624]/15 pb-3">
              <div>
                <p className="font-mono text-[11px] text-[#5C687A]">
                  {lightboxPaper.venue} · {lightboxPaper.year}
                </p>
                <h3
                  id="lightbox-title"
                  className="mt-1 font-serif text-lg font-medium leading-snug text-[#0E1624]"
                >
                  {lightboxPaper.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPaper(null)}
                aria-label="Close figure preview"
                className="press-target shrink-0 rounded-[3px] border border-[#0E1624]/20 p-1.5 text-[#0E1624] hover:bg-[#EBE6DA]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden border border-[#0E1624]/15 bg-[#FDFCF9]">
              <Image
                src={lightboxPaper.figure}
                alt={`${lightboxPaper.title} expanded schematic diagram`}
                width={960}
                height={608}
                unoptimized
                className="aspect-[240/152] w-full object-contain"
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-[#384457]">{lightboxPaper.description}</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
