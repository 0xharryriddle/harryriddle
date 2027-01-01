'use client'

import { ArrowLeft, Layers, Moon, Sun, Sunset } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef } from 'react'
import { useTheme } from '@/components/theme-provider'

export function VisualLabFrame() {
  const searchParams = useSearchParams()
  const { theme, lighting, cycleLighting } = useTheme()
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const sim = searchParams.get('sim')
  const hash = sim && /^[a-z0-9-]+$/i.test(sim) ? `#sim=${sim}` : ''

  const syncTheme = useCallback(() => {
    const root = iframeRef.current?.contentDocument?.documentElement
    if (!root) return
    root.dataset.theme = theme
    root.dataset.lighting = lighting
  }, [theme, lighting])

  useEffect(syncTheme, [syncTheme])

  const lightingLabel =
    lighting === 'morning'
      ? 'Morning paper (switch to Golden)'
      : lighting === 'golden'
        ? 'Golden paper (switch to Night)'
        : 'Night ink (switch to Morning)'

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-canvas)]"
    >
      <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-x-1 border-b border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-2 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/knowledge"
            className="press-target inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[6px] px-1 font-mono text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] sm:px-2"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span className="sm:hidden">Vault</span>
            <span className="hidden sm:inline">Knowledge Vault</span>
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-[var(--hairline-strong)] sm:inline-block"
          />
          <h1 className="whitespace-nowrap font-serif text-lg leading-tight text-[var(--ink-primary)] sm:text-xl">
            <span className="hidden md:inline">Interactive </span>Visual Lab
          </h1>
        </div>

        <nav
          aria-label="Visual lab controls"
          className="flex shrink-0 items-center gap-1 sm:gap-1.5"
        >
          <Link
            href="/knowledge/figures"
            aria-label="SVG gallery"
            className="press-target inline-flex h-11 min-w-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] font-mono text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] sm:px-2.5"
          >
            <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span className="hidden sm:inline">SVG gallery</span>
          </Link>

          <button
            type="button"
            onClick={cycleLighting}
            aria-label={lightingLabel}
            title={lightingLabel}
            className="press-target flex h-11 w-11 items-center justify-center rounded-[6px] text-[var(--accent-primary-text)] hover:bg-[var(--bg-recess)]"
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
            className="press-target inline-flex h-11 items-center whitespace-nowrap rounded-[6px] px-1 font-mono text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] sm:px-2.5"
          >
            <span className="sm:hidden">Home</span>
            <span className="hidden sm:inline">Studio Home</span>
          </Link>
        </nav>
      </header>

      <iframe
        ref={iframeRef}
        src={`/knowledge-lab/index.html${hash}`}
        onLoad={syncTheme}
        title="Harry Learn Everything Interactive Visual Lab"
        className="min-h-0 w-full flex-1 border-0 bg-[var(--bg-canvas)]"
      />
    </main>
  )
}
