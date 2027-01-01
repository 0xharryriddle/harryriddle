'use client'

import { ArrowRight, Check, Copy, ExternalLink, Maximize2, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { LinkBrandIcon } from '@/components/brand-icons'
import { NativeDialog } from '@/components/native-dialog'
import type { InDepthDetail } from './types'

interface InDepthDrawerProps {
  detail: InDepthDetail | null
  onClose: () => void
}

export function InDepthDrawer({ detail, onClose }: InDepthDrawerProps) {
  return detail ? <Inspector key={detail.id} detail={detail} onClose={onClose} /> : null
}

function Inspector({ detail, onClose }: { detail: InDepthDetail; onClose: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle')
  const citationRef = useRef<HTMLTextAreaElement>(null)
  const previewCloseRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (copyState !== 'copied') return
    const timer = window.setTimeout(() => setCopyState('idle'), 2000)
    return () => window.clearTimeout(timer)
  }, [copyState])

  async function handleCopyBibtex() {
    if (!detail.bibtex) return
    try {
      await navigator.clipboard.writeText(detail.bibtex)
      setCopyState('copied')
    } catch {
      setCopyState('manual')
      citationRef.current?.focus()
      citationRef.current?.select()
    }
  }

  return (
    <>
      <NativeDialog
        aria-labelledby="indepth-drawer-title"
        onClose={onClose}
        className="justify-end"
      >
        <div className="drawer-slide-in relative z-10 flex w-full max-w-[30rem] flex-col border-l border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-2xl [overflow-wrap:anywhere]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--hairline)] py-2 pl-4 pr-2 sm:pl-6 sm:pr-4">
          <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
            {detail.eyebrow}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="press-target grid size-11 shrink-0 place-items-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="indepth-drawer-title"
          className="world-panel-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 focus-visible:outline-offset-[-3px] sm:p-6"
        >
          <h2
            id="indepth-drawer-title"
            className="font-serif text-2xl font-medium leading-tight tracking-[-0.02em] sm:text-[1.7rem]"
          >
            {detail.title}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-[var(--ink-secondary)]">
            {detail.subtitle}
          </p>
          <p className="mt-2 font-mono text-xs text-[var(--accent-primary-text)]">
            {detail.status}
          </p>

          {detail.screenshot ? (
            <div className="mt-5 overflow-hidden rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--code-bg)]">
              <Image
                src={detail.screenshot}
                alt={`${detail.title} screenshot`}
                width={920}
                height={580}
                unoptimized
                className="h-auto w-full object-cover object-left-top"
              />
            </div>
          ) : detail.artwork ? (
            <div className="mt-5 aspect-[16/10] overflow-hidden rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-recess)]">
              <Image
                src={detail.artwork}
                alt={`${detail.title} editorial illustration`}
                width={960}
                height={600}
                unoptimized
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}

          {detail.figure ? (
            <div className="mt-5">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true })
                  setExpanded(true)
                }}
                className="group relative block w-full overflow-hidden rounded-[8px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-4 text-left"
              >
                <Image
                  src={detail.figure}
                  alt={`${detail.title} architecture diagram`}
                  width={680}
                  height={420}
                  unoptimized
                  className="mx-auto h-auto max-h-56 w-auto"
                />
                <span className="mt-2 flex items-center justify-end gap-1.5 font-mono text-xs text-[#475569] group-hover:text-[#0b121e]">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>Inspect figure</span>
                </span>
              </button>
            </div>
          ) : null}

          <p className="mt-6 text-base leading-[1.7] text-[var(--ink-secondary)]">
            {detail.body}
          </p>

          {detail.metrics && detail.metrics.length > 0 ? (
            <dl className="mt-6 grid grid-cols-2 gap-3 border-y border-[var(--hairline)] py-4 sm:grid-cols-3">
              {detail.metrics.map((metric) => (
                <div key={metric.label}>
                  <dt className="font-mono text-xs text-[var(--ink-muted)]">{metric.label}</dt>
                  <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-[var(--ink-primary)]">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {detail.verificationNote ? (
            <p className="mt-5 border-l-2 border-[var(--accent-primary)] pl-3.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {detail.verificationNote}
            </p>
          ) : null}

          {detail.tags && detail.tags.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {detail.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-[var(--hairline)] bg-[var(--bg-recess)] px-2 py-1 font-mono text-xs text-[var(--ink-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          {detail.bibtex ? (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between gap-2">
                <label htmlFor="inspector-citation" className="font-mono text-xs text-[var(--ink-secondary)]">
                  BibTeX
                </label>
                <button
                  type="button"
                  onClick={handleCopyBibtex}
                  className="press-target inline-flex min-h-11 min-w-32 items-center justify-center gap-1.5 rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] px-3 font-mono text-xs hover:border-[var(--accent-primary)]"
                >
                  {copyState === 'copied' ? (
                    <Check className="size-4 text-[var(--signal-pass)]" aria-hidden="true" />
                  ) : (
                    <Copy className="size-4" aria-hidden="true" />
                  )}
                  {copyState === 'copied' ? 'Copied' : 'Copy BibTeX'}
                </button>
              </div>
              <p
                role="status"
                className={copyState === 'manual' ? 'mb-2 text-sm text-[var(--ink-secondary)]' : 'sr-only'}
              >
                {copyState === 'manual'
                  ? 'Clipboard unavailable. Select the citation and copy it manually.'
                  : copyState === 'copied' ? 'BibTeX copied.' : ''}
              </p>
              <textarea
                id="inspector-citation"
                ref={citationRef}
                readOnly
                rows={7}
                value={detail.bibtex}
                className="block w-full resize-y rounded-lg border border-[var(--hairline)] bg-[var(--bg-recess)] p-3 font-mono text-sm leading-relaxed text-[var(--ink-primary)]"
              />
            </div>
          ) : null}
        </div>

        <div className="flex max-h-[32dvh] shrink-0 flex-wrap items-center gap-2 overflow-y-auto overscroll-contain border-t border-[var(--hairline)] bg-[var(--bg-canvas)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          {detail.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className="press-target inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs font-medium hover:border-[var(--accent-primary)]"
            >
              <LinkBrandIcon href={link.href} className="h-3.5 w-3.5 shrink-0" />
              <span>{link.label}</span>
              {link.external ? (
                <ExternalLink className="h-2.5 w-2.5 opacity-70" aria-hidden="true" />
              ) : null}
            </a>
          ))}

          {detail.fullRoute ? (
            <Link
              href={detail.fullRoute}
              onClick={onClose}
              className="press-target ml-auto inline-flex min-h-11 items-center gap-1 font-mono text-xs font-medium text-[var(--accent-primary-text)] hover:underline"
            >
              <span>Full dossier</span>
              <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
        </div>
      </NativeDialog>

      {expanded && detail.figure ? (
        <NativeDialog
          aria-label="Expanded figure preview"
          initialFocusRef={previewCloseRef}
          onClose={() => setExpanded(false)}
          className="items-center justify-center"
        >
          <div className="panel-enter relative z-10 flex max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-5xl flex-col overflow-hidden rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between gap-3 py-1.5 pl-4 pr-2">
              <a
                href={detail.figure}
                target="_blank"
                rel="noopener noreferrer"
                className="prose-link inline-flex min-h-11 items-center gap-2 font-mono text-xs"
              >
                Open full size <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                ref={previewCloseRef}
                onClick={() => setExpanded(false)}
                aria-label="Close expanded figure"
                className="press-target grid size-11 place-items-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-label="Expanded diagram"
              className="min-h-0 overflow-auto overscroll-contain bg-[#FCFBF8] p-2 focus-visible:outline-offset-[-3px] sm:p-4"
            >
              <Image
                src={detail.figure}
                alt={`${detail.title} expanded diagram`}
                width={1100}
                height={700}
                unoptimized
                className="mx-auto h-auto w-full"
              />
            </div>
          </div>
        </NativeDialog>
      ) : null}
    </>
  )
}
