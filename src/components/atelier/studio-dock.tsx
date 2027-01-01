'use client'

import { Moon, Search, Sun, Sunset } from 'lucide-react'
import Link from 'next/link'
import { useTheme } from '@/components/theme-provider'
import type { StudioTab } from './types'

const DOCK_TABS: Array<{ id: StudioTab; label: string; href: string }> = [
  { id: 'home', label: 'home', href: '/' },
  { id: 'builder', label: 'builder', href: '/systems' },
  { id: 'academic', label: 'academic', href: '/academic' },
  { id: 'knowledge', label: 'knowledge', href: '/knowledge' },
  { id: 'garden', label: 'garden', href: '/garden' },
  { id: 'story', label: 'story', href: '/story' },
]

export function StudioDock({ activeTab }: { activeTab: StudioTab }) {
  const { lighting, cycleLighting, setPaletteOpen } = useTheme()

  const lightingLabel =
    lighting === 'morning'
      ? 'Morning paper (switch to Golden)'
      : lighting === 'golden'
        ? 'Golden paper (switch to Night)'
        : 'Night ink (switch to Morning)'

  return (
    <nav
      aria-label="Primary studio navigation"
      data-canvas-control
      className="floating-chrome fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-1/2 z-50 flex w-[calc(100%-1.5rem)] max-w-[26rem] -translate-x-1/2 items-center gap-1 rounded-xl border border-[var(--hairline-strong)] p-1 shadow-[0_8px_28px_rgba(11,18,30,0.08)] sm:w-auto sm:max-w-none md:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] md:left-auto md:right-5 md:translate-x-0"
    >
      <div className="grid min-w-0 flex-1 grid-cols-3 gap-0.5 sm:flex sm:items-center">
        {DOCK_TABS.map((tab) => {
          const isActive = tab.id === activeTab
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? 'page' : undefined}
              className={`press-target relative inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg px-1 font-sans text-[13px] leading-none transition-colors sm:px-2.5 sm:text-sm ${
                isActive
                  ? 'bg-[var(--bg-recess)] font-medium text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[var(--accent-primary)]"
                />
              ) : null}
              {tab.id === 'knowledge' ? (
                <>
                  <span className="sm:hidden">vault</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </>
              ) : (
                <span>{tab.label}</span>
              )}
            </Link>
          )
        })}
      </div>

      <span aria-hidden="true" className="h-16 w-px shrink-0 bg-[var(--hairline-strong)] sm:h-5" />

      <div className="flex shrink-0 flex-col items-center gap-0.5 sm:flex-row">
        <button
          type="button"
          onClick={cycleLighting}
          aria-label={lightingLabel}
          title={lightingLabel}
          className="press-target flex h-11 w-11 items-center justify-center rounded-[7px] text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
        >
          {lighting === 'morning' ? (
            <Sun className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          ) : lighting === 'golden' ? (
            <Sunset className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true })
            setPaletteOpen(true)
          }}
          aria-label="Open search palette"
          title="Search (/)"
          className="press-target flex h-11 w-11 items-center justify-center rounded-[7px] text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
        >
          <Search className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
