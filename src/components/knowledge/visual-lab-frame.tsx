'use client'

import { ArrowLeft, Layers, Moon, Sun, Sunset } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useTheme } from '@/components/theme-provider'

export function VisualLabFrame() {
  const searchParams = useSearchParams()
  const { theme, lighting, cycleLighting } = useTheme()
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const initialThemeRef = useRef(theme)

  const safeSim = useMemo(() => {
    const raw = searchParams.get('sim')
    if (!raw || !/^[a-z0-9-]+$/i.test(raw)) return null
    return raw
  }, [searchParams])

  const iframeSrc = useMemo(() => {
    const query = `?theme=${initialThemeRef.current}`
    const hash = safeSim ? `#sim=${encodeURIComponent(safeSim)}` : ''
    return `/knowledge-lab/index.html${query}${hash}`
  }, [safeSim])

  const syncTheme = useCallback(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    try {
      const doc = iframe.contentWindow?.document
      if (!doc?.documentElement) return
      const current = doc.documentElement.getAttribute('data-theme')
      if (current !== theme) {
        doc.documentElement.setAttribute('data-theme', theme)
        // Notify simulation canvas views to redraw with matching palette
        iframe.contentWindow?.dispatchEvent(new HashChangeEvent('hashchange'))
      }
    } catch {
      // Ignore transient iframe load states
    }
  }, [theme])

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    syncTheme()
    iframe.addEventListener('load', syncTheme)
    return () => {
      iframe.removeEventListener('load', syncTheme)
    }
  }, [syncTheme])

  const lightingLabel =
    lighting === 'morning'
      ? 'Morning paper (switch to Golden)'
      : lighting === 'golden'
        ? 'Golden paper (switch to Night)'
        : 'Night ink (switch to Morning)'

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-canvas)]">
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/knowledge"
            className="press-target inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] px-2 py-1 font-mono text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span className="sm:hidden">Vault</span>
            <span className="hidden sm:inline">Knowledge Vault</span>
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-[var(--hairline-strong)] md:inline-block"
          />
          <span className="hidden truncate font-display text-xs font-medium text-[var(--ink-primary)] md:inline">
            Interactive Visual Lab
          </span>
        </div>

        <nav
          aria-label="Visual lab controls"
          className="flex shrink-0 items-center gap-1 sm:gap-1.5"
        >
          <Link
            href="/knowledge/figures"
            className="press-target inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[var(--hairline)] px-2 font-mono text-[11px] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)] sm:px-2.5"
          >
            <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span className="sm:hidden">SVGs</span>
            <span className="hidden sm:inline">22 SVG Gallery</span>
          </Link>

          <button
            type="button"
            onClick={cycleLighting}
            aria-label={lightingLabel}
            title={lightingLabel}
            className="press-target flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
          >
            {lighting === 'morning' ? (
              <Sun className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            ) : lighting === 'golden' ? (
              <Sunset className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>

          <Link
            href="/"
            className="press-target inline-flex h-8 items-center whitespace-nowrap rounded-[6px] border border-[var(--hairline)] px-2 font-mono text-[11px] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)] sm:px-2.5"
          >
            <span className="sm:hidden">Home</span>
            <span className="hidden sm:inline">Studio Home</span>
          </Link>
        </nav>
      </header>

      <iframe
        ref={iframeRef}
        src={iframeSrc}
        title="Harry Learn Everything Interactive Visual Lab"
        className="w-full flex-1 border-0 bg-[var(--bg-canvas)]"
      />
    </div>
  )
}
