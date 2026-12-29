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
      className="floating-chrome fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-0 rounded-[10px] border border-[var(--hairline-strong)] p-1 shadow-[0_8px_28px_rgba(11,18,30,0.08)] sm:gap-0.5 md:bottom-5 md:left-auto md:right-5 md:translate-x-0"
    >
      <div className="flex items-center gap-0 sm:gap-0.5">
        {DOCK_TABS.map((tab) => {
          const isActive = tab.id === activeTab
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? 'page' : undefined}
              className={`press-target inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap rounded-[7px] px-1.5 py-1.5 font-sans text-[10.5px] leading-none transition-colors sm:gap-1.5 sm:px-2.5 sm:text-[13px] ${
                isActive
                  ? 'bg-[var(--bg-recess)] font-medium text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="h-1 w-1 shrink-0 rounded-full bg-[var(--accent-primary)]"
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

      <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-[var(--hairline)] sm:mx-1" />

      <div className="flex shrink-0 items-center gap-0 sm:gap-0.5">
        <button
          type="button"
          onClick={cycleLighting}
          aria-label={lightingLabel}
          title={lightingLabel}
          className="press-target flex h-8 w-6 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] sm:w-8"
        >
          {lighting === 'morning' ? (
            <Sun className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          ) : lighting === 'golden' ? (
            <Sunset className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label="Open search palette"
          title="Search (/)"
          className="press-target flex h-8 w-6 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] sm:w-8"
        >
          <Search className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
