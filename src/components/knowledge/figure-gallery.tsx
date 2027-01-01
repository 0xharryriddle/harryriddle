'use client'

import { ArrowLeft, ArrowRight, ExternalLink, Play, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { NativeDialog } from '@/components/native-dialog'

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

  function movePlate(direction: number) {
    if (activeIndex !== null) setActiveIndex((activeIndex + direction + items.length) % items.length)
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((item, index) => (
          <article
            key={item.file}
            className="flex min-w-0 flex-col rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 [overflow-wrap:anywhere]">
              <div className="min-w-0 flex-[1_1_13rem]">
                <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                  Plate {item.number} · {item.trackLabel}
                </p>
                <h2 className="mt-1 font-serif text-[1.1rem] font-medium leading-snug text-[var(--ink-primary)]">
                  {item.title}
                </h2>
              </div>
              {item.noteCodes.length > 0 ? (
                <span className="rounded border border-[var(--hairline)] bg-[var(--bg-recess)] px-2 py-0.5 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                  Note {item.noteCodes.join(' / ')}
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true })
                setActiveIndex(index)
              }}
              aria-haspopup="dialog"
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
                  className="press-target inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-recess)] px-2.5 font-medium text-[var(--accent-cobalt)] hover:border-[var(--accent-cobalt)]"
                >
                  <Play className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Open simulation</span>
                </Link>
              ) : null}

              <a
                href={`/knowledge-figures/${item.file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="press-target inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--hairline)] px-2.5 text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
              >
                <span>Raw SVG</span>
                <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              </a>
            </div>

            {item.companionNotes.length > 0 ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--hairline)] pt-3 text-xs">
                <span className="font-mono text-xs text-[var(--ink-muted)]">
                  Notes
                </span>
                {item.companionNotes.map((note) => (
                  <Link
                    key={note.slug}
                    href={`/knowledge/${note.slug}`}
                    className="prose-link inline-flex min-h-11 items-center py-1.5 leading-relaxed [overflow-wrap:anywhere]"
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
        <NativeDialog
          aria-labelledby="figure-lightbox-title"
          onClose={() => setActiveIndex(null)}
          onKeyDown={(event) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault()
              movePlate(event.key === 'ArrowRight' ? 1 : -1)
            }
          }}
          className="items-center justify-center"
        >
          <div className="panel-enter relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-5xl flex-col overflow-hidden rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-2xl [overflow-wrap:anywhere] sm:max-h-[92dvh] sm:w-[calc(100%-3rem)]">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--hairline)] py-1.5 pl-4 pr-2 sm:pl-5 sm:pr-3">
              <div className="min-w-0" aria-live="polite" aria-atomic="true">
                <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                  Plate {activeItem.number} · {activeItem.trackLabel}
                  {activeItem.noteCodes.length > 0
                    ? ` · Note ${activeItem.noteCodes.join(' / ')}`
                    : ''}
                </p>
                <h3
                  id="figure-lightbox-title"
                  className="mt-1 font-serif text-lg font-medium leading-tight sm:text-xl"
                >
                  {activeItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close figure preview"
                className="press-target grid size-11 shrink-0 place-items-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Diagram and related resources"
              className="world-panel-scroll min-h-0 overflow-y-auto overscroll-contain focus-visible:outline-offset-[-3px]"
            >
              <Image
                src={`/knowledge-figures/${activeItem.file}`}
                alt={`${activeItem.title} expanded vector diagram`}
                width={1200}
                height={750}
                unoptimized
                className="mx-auto h-auto max-h-[58dvh] w-full bg-[#FCFBF8] object-contain p-1.5 sm:p-3"
              />
              <div className="flex flex-wrap items-center gap-2 px-3 py-2 font-mono text-xs sm:px-5">
                <a
                  href={`/knowledge-figures/${activeItem.file}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="prose-link inline-flex min-h-11 items-center gap-1.5 pr-1"
                >
                  Full SVG <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
                {activeItem.simId ? (
                  <Link
                    href={`/knowledge/lab?sim=${encodeURIComponent(activeItem.simId)}`}
                    onClick={() => setActiveIndex(null)}
                    className="press-target inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--hairline-strong)] bg-[var(--accent-cobalt-soft)] px-2.5 text-[var(--accent-cobalt)] hover:border-[var(--accent-cobalt)]"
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
                    className="press-target inline-flex min-h-11 items-center rounded-md border border-[var(--hairline-strong)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)]"
                  >
                    Note {note.code || note.title}
                  </Link>
                ))}
              </div>

            </div>
            <div className="flex shrink-0 items-center justify-center border-t border-[var(--hairline)] py-1.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => movePlate(-1)}
                  aria-label="Previous plate"
                  className="press-target inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-[var(--hairline-strong)] px-3 font-mono text-xs hover:bg-[var(--bg-subtle)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span className="hidden sm:inline">Prev</span>
                </button>
                <span className="px-1.5 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                  {activeIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  onClick={() => movePlate(1)}
                  aria-label="Next plate"
                  className="press-target inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-[var(--hairline-strong)] px-3 font-mono text-xs hover:bg-[var(--bg-subtle)]"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </NativeDialog>
      ) : null}
    </>
  )
}
