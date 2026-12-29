'use client'

import { ArrowLeft, ArrowRight, ExternalLink, Play, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export interface FigureCompanionNote {
  slug: string
  code: string
  title: string
}

export interface FigureGalleryItem {
  file: string
  number: string
  title: string
  simId: string | null
  noteCodes: string[]
  companionNotes: FigureCompanionNote[]
  trackLabel: string
}

export function FigureGallery({ items }: { items: FigureGalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const activeItem = activeIndex !== null ? (items[activeIndex] ?? null) : null

  useEffect(() => {
    if (activeIndex === null) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveIndex(null)
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length))
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length))
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIndex, items.length])

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((item, index) => (
          <article
            key={item.file}
            className="flex min-w-0 flex-col rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 sm:p-5"
          >
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                  Plate {item.number} · {item.trackLabel}
                </p>
                <h2 className="mt-1 font-serif text-[1.1rem] font-medium leading-snug text-[var(--ink-primary)]">
                  {item.title}
                </h2>
              </div>
              {item.noteCodes.length > 0 ? (
                <span className="shrink-0 rounded-[4px] border border-[var(--hairline)] bg-[var(--bg-recess)] px-2 py-0.5 font-mono text-[10.5px] tabular-nums text-[var(--ink-secondary)]">
                  Note {item.noteCodes.join(' / ')}
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Inspect ${item.title} in lightbox`}
              className="press-target group block w-full overflow-hidden rounded-[8px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-2 hover:border-[var(--accent-primary)]"
            >
              <Image
                src={`/knowledge-figures/${item.file}`}
                alt={item.title}
                width={640}
                height={400}
                unoptimized
                className="aspect-[16/10] w-full object-contain"
              />
            </button>

            <div className="mt-3.5 flex flex-wrap items-center gap-2 font-mono text-xs">
              {item.simId ? (
                <Link
                  href={`/knowledge/lab?sim=${encodeURIComponent(item.simId)}`}
                  className="press-target inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--hairline-strong)] bg-[var(--bg-recess)] px-2.5 py-1.5 text-[11.5px] font-medium text-[var(--accent-cobalt)] hover:border-[var(--accent-cobalt)]"
                >
                  <Play className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Open simulation</span>
                </Link>
              ) : null}

              <a
                href={`/knowledge-figures/${item.file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="press-target inline-flex items-center gap-1 rounded-[6px] border border-[var(--hairline)] px-2.5 py-1.5 text-[11.5px] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
              >
                <span>Raw SVG</span>
                <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              </a>
            </div>

            {item.companionNotes.length > 0 ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--hairline)] pt-3 text-xs">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.05em] text-[var(--ink-muted)]">
                  Notes
                </span>
                {item.companionNotes.map((note) => (
                  <Link
                    key={note.slug}
                    href={`/knowledge/${note.slug}`}
                    className="prose-link truncate font-mono text-[11.5px]"
                  >
                    {note.code ? `${note.code} · ` : ''}
                    {note.title}
                  </Link>
                ))}
              </div>
            ) : null}
          </article>
        ))}
      </div>

      {/* Lightbox Dialog */}
      {activeItem && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="figure-lightbox-title"
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
        >
          <button
            type="button"
            aria-label="Close figure preview"
            onClick={() => setActiveIndex(null)}
            className="drawer-backdrop-in fixed inset-0 cursor-default"
            style={{ backgroundColor: 'rgba(7, 11, 17, 0.78)' }}
          />
          <div className="panel-enter relative z-10 flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[14px] border border-[var(--hairline-strong)] bg-[#FDFCF9] p-4 text-[#0B121E] shadow-[0_24px_64px_rgba(0,0,0,0.42)] sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#0B121E]/15 pb-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] tabular-nums text-[#475569]">
                  Plate {activeItem.number} · {activeItem.trackLabel}
                  {activeItem.noteCodes.length > 0
                    ? ` · Note ${activeItem.noteCodes.join(' / ')}`
                    : ''}
                </p>
                <h3
                  id="figure-lightbox-title"
                  className="mt-1 font-serif text-lg font-medium leading-snug text-[#0B121E] sm:text-xl"
                >
                  {activeItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close figure preview"
                className="press-target shrink-0 rounded-[6px] border border-[#0B121E]/20 p-1.5 text-[#0B121E] hover:bg-[#EBE6DA]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <div className="world-panel-scroll mt-4 flex-1 overflow-auto rounded-[8px] border border-[#0B121E]/15 bg-[#FCFBF8] p-2 sm:p-3">
              <Image
                src={`/knowledge-figures/${activeItem.file}`}
                alt={`${activeItem.title} expanded vector diagram`}
                width={1200}
                height={750}
                unoptimized
                className="mx-auto h-auto w-full object-contain"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                {activeItem.simId ? (
                  <Link
                    href={`/knowledge/lab?sim=${encodeURIComponent(activeItem.simId)}`}
                    onClick={() => setActiveIndex(null)}
                    className="press-target inline-flex items-center gap-1.5 rounded-[6px] border border-[#134582]/30 bg-[#134582]/10 px-2.5 py-1.5 text-[#134582] hover:bg-[#134582]/15"
                  >
                    <Play className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Open simulation</span>
                  </Link>
                ) : null}
                {activeItem.companionNotes.map((note) => (
                  <Link
                    key={note.slug}
                    href={`/knowledge/${note.slug}`}
                    onClick={() => setActiveIndex(null)}
                    className="press-target rounded-[6px] border border-[#0B121E]/15 px-2.5 py-1.5 text-[#1F2937] hover:bg-[#EBE6DA]"
                  >
                    Note {note.code || note.title}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? null : (prev - 1 + items.length) % items.length,
                    )
                  }
                  aria-label="Previous plate"
                  className="press-target inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#0B121E]/20 px-2.5 font-mono text-xs text-[#0B121E] hover:bg-[#EBE6DA]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span className="hidden sm:inline">Prev</span>
                </button>
                <span className="px-1.5 font-mono text-[11px] tabular-nums text-[#475569]">
                  {activeIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length))
                  }
                  aria-label="Next plate"
                  className="press-target inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#0B121E]/20 px-2.5 font-mono text-xs text-[#0B121E] hover:bg-[#EBE6DA]"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
