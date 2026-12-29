'use client'

import { ArrowRight, Check, Copy, ExternalLink, Maximize2, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { LinkBrandIcon } from '@/components/brand-icons'
import type { InDepthDetail } from './types'

interface InDepthDrawerProps {
  detail: InDepthDetail | null
  onClose: () => void
}

export function InDepthDrawer({ detail, onClose }: InDepthDrawerProps) {
  const [copied, setCopied] = useState(false)
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)

  const detailId = detail?.id
  useEffect(() => {
    if (detailId === undefined) return
    setCopied(false)
    setLightboxSrc(null)
  }, [detailId])

  useEffect(() => {
    if (!detail) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (lightboxSrc) {
          setLightboxSrc(null)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [detail, lightboxSrc, onClose])

  if (!detail) return null

  const handleCopyBibtex = async () => {
    if (!detail.bibtex) return
    try {
      await navigator.clipboard.writeText(detail.bibtex)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Fallback ignored when clipboard unavailable
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Close detail panel"
        tabIndex={-1}
        onClick={onClose}
        className="drawer-backdrop-in fixed inset-0 z-[70] cursor-default"
        style={{ backgroundColor: 'color-mix(in srgb, #070b11 24%, transparent)' }}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="indepth-drawer-title"
        className="drawer-slide-in fixed inset-y-0 right-0 z-[75] flex w-full max-w-[480px] flex-col border-l border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-[-16px_0_48px_rgba(11,18,30,0.12)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--hairline)] px-6 py-4">
          <p className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
            {detail.eyebrow}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="press-target flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="world-panel-scroll flex-1 overflow-y-auto px-6 pb-10 pt-6">
          <h2
            id="indepth-drawer-title"
            className="font-serif text-[1.45rem] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)]"
          >
            {detail.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {detail.subtitle}
          </p>
          <p className="mt-2 font-mono text-[11px] text-[var(--accent-primary-text)]">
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
                onClick={() => setLightboxSrc(detail.figure ?? null)}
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
                <span className="mt-2 flex items-center justify-end gap-1 font-mono text-[10px] text-[#475569] group-hover:text-[#0b121e]">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>Inspect figure</span>
                </span>
              </button>
            </div>
          ) : null}

          <p className="mt-6 text-[0.925rem] leading-[1.7] text-[var(--ink-secondary)]">
            {detail.body}
          </p>

          {detail.metrics && detail.metrics.length > 0 ? (
            <dl className="mt-6 grid grid-cols-2 gap-3 border-y border-[var(--hairline)] py-4 sm:grid-cols-3">
              {detail.metrics.map((metric) => (
                <div key={metric.label}>
                  <dt className="font-mono text-[10px] text-[var(--ink-muted)]">{metric.label}</dt>
                  <dd className="mt-0.5 font-mono text-xs font-medium tabular-nums text-[var(--ink-primary)]">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {detail.verificationNote ? (
            <p className="mt-5 border-l-2 border-[var(--accent-primary)] pl-3.5 text-xs leading-[1.6] text-[var(--ink-muted)]">
              {detail.verificationNote}
            </p>
          ) : null}

          {detail.tags && detail.tags.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {detail.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[5px] border border-[var(--hairline)] bg-[var(--bg-recess)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--ink-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          {detail.bibtex ? (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">BibTeX</span>
                <button
                  type="button"
                  onClick={handleCopyBibtex}
                  className="press-target inline-grid place-items-center rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]"
                >
                  <span
                    className={`col-start-1 row-start-1 inline-flex items-center gap-1.5 transition-[opacity,filter,transform] duration-[160ms] ease-[var(--ease-out,cubic-bezier(0.23,1,0.32,1))] motion-reduce:transition-none ${
                      copied
                        ? 'pointer-events-none scale-[0.98] opacity-0 blur-[2px]'
                        : 'scale-100 opacity-100 blur-0'
                    }`}
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy BibTeX</span>
                  </span>
                  <span
                    aria-live="polite"
                    className={`col-start-1 row-start-1 inline-flex items-center gap-1.5 text-[var(--signal-pass)] transition-[opacity,filter,transform] duration-[160ms] ease-[var(--ease-out,cubic-bezier(0.23,1,0.32,1))] motion-reduce:transition-none ${
                      copied
                        ? 'scale-100 opacity-100 blur-0'
                        : 'pointer-events-none scale-[0.98] opacity-0 blur-[2px]'
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>Copied</span>
                  </span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-[8px] border border-[var(--hairline)] bg-[var(--code-bg)] p-3.5 font-mono text-[11px] leading-[1.55] text-[#efece4]">
                <code>{detail.bibtex}</code>
              </pre>
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[var(--hairline)] bg-[var(--bg-canvas)] px-6 py-4">
          {detail.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className="press-target inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-primary)]"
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
              className="press-target ml-auto inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--accent-primary-text)] hover:underline"
            >
              <span>Full dossier</span>
              <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </aside>

      {lightboxSrc ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded figure preview"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            aria-label="Close figure lightbox"
            onClick={() => setLightboxSrc(null)}
            className="drawer-backdrop-in fixed inset-0 cursor-default bg-[#070b11]/75"
          />
          <div className="panel-enter relative z-10 max-h-[88vh] max-w-4xl overflow-auto rounded-[10px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              aria-label="Close expanded figure"
              className="press-target absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#0b121e]/15 bg-white text-[#0b121e] hover:bg-[#ebe6da]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <Image
              src={lightboxSrc}
              alt={`${detail.title} expanded diagram`}
              width={1100}
              height={700}
              unoptimized
              className="h-auto max-h-[78vh] w-auto"
            />
          </div>
        </div>
      ) : null}
    </>
  )
}
