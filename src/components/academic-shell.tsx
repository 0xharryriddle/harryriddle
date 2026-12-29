'use client'

import { BookOpen, PanelRightClose, PanelRightOpen, User, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AcademicSidebar } from '@/components/academic-sidebar'
import type { ResearchLogEntry } from '@/data/researchLog'

interface AcademicShellProps {
  children: React.ReactNode
  researchLog: ResearchLogEntry[]
}

function ResearchLogList({
  entries,
  onNavigate,
}: {
  entries: ResearchLogEntry[]
  onNavigate?: () => void
}) {
  return (
    <ul className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
      {entries.map((entry) => {
        const isExternal = Boolean(entry.href?.startsWith('http'))
        return (
          <li key={`${entry.date}-${entry.title}`} className="py-4 first:pt-3">
            <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">{entry.date}</p>
            {entry.href ? (
              isExternal ? (
                <a
                  href={entry.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-sm font-medium leading-snug text-[var(--ink-primary)] transition-colors duration-150 hover:text-[var(--accent-cobalt)]"
                >
                  {entry.title}
                </a>
              ) : (
                <Link
                  href={entry.href}
                  onClick={onNavigate}
                  className="mt-1 inline-block text-sm font-medium leading-snug text-[var(--ink-primary)] transition-colors duration-150 hover:text-[var(--accent-cobalt)]"
                >
                  {entry.title}
                </Link>
              )
            ) : (
              <p className="mt-1 text-sm font-medium leading-snug text-[var(--ink-primary)]">
                {entry.title}
              </p>
            )}
            <p className="mt-1.5 text-xs leading-5 text-[var(--ink-secondary)]">{entry.detail}</p>
          </li>
        )
      })}
    </ul>
  )
}

export function AcademicShell({ children, researchLog }: AcademicShellProps) {
  const [logOpen, setLogOpen] = useState(true)
  const [mobileDrawer, setMobileDrawer] = useState<'profile' | 'log' | null>(null)

  useEffect(() => {
    if (!mobileDrawer) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileDrawer(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileDrawer])

  return (
    <div className="pb-12">
      {/* Mobile / tablet quick-drawer bar */}
      <div className="mb-8 flex items-center gap-2 border-b border-[var(--hairline)] pb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileDrawer((current) => (current === 'profile' ? null : 'profile'))}
          aria-expanded={mobileDrawer === 'profile'}
          className="press-target inline-flex h-8 items-center gap-2 rounded-[6px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
        >
          <User className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
          <span>Profile</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileDrawer((current) => (current === 'log' ? null : 'log'))}
          aria-expanded={mobileDrawer === 'log'}
          className="press-target inline-flex h-8 items-center gap-2 rounded-[6px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
        >
          <BookOpen
            className="h-4 w-4 text-[var(--ink-muted)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>Research log</span>
        </button>
      </div>

      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-8">
        {/* Zone 1: Left sticky researcher rail */}
        <aside
          aria-label="Researcher profile"
          className="hidden lg:sticky lg:top-20 lg:block lg:w-[256px] lg:shrink-0"
        >
          <AcademicSidebar />
        </aside>

        {/* Zone 2: Center archival monograph prose */}
        <div className="min-w-0 flex-1">
          <div className="mx-auto max-w-[66ch]">
            <div
              className={`mb-6 hidden items-center justify-end lg:flex ${logOpen ? 'xl:hidden' : ''}`}
            >
              {!logOpen ? (
                <button
                  type="button"
                  onClick={() => setLogOpen(true)}
                  aria-expanded={false}
                  className="press-target hidden h-8 items-center gap-2 rounded-[6px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] xl:inline-flex"
                >
                  <PanelRightOpen className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>Show log</span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => setMobileDrawer('log')}
                aria-expanded={mobileDrawer === 'log'}
                className="press-target inline-flex h-8 items-center gap-2 rounded-[6px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] xl:hidden"
              >
                <BookOpen className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Show log</span>
              </button>
            </div>

            {children}
          </div>
        </div>

        {/* Zone 3: Right collapsible Research Log rail */}
        {logOpen ? (
          <aside
            aria-label="Research log"
            className="hidden xl:sticky xl:top-20 xl:block xl:w-[248px] xl:shrink-0 xl:border-l xl:border-[var(--hairline)] xl:pl-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-primary)]">
                <span className="reg-mark" aria-hidden="true" />
                <span>Research log</span>
              </h2>
              <button
                type="button"
                onClick={() => setLogOpen(false)}
                aria-expanded={true}
                className="press-target inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2 text-xs text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]/70 hover:text-[var(--ink-primary)]"
              >
                <PanelRightClose className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Hide log</span>
              </button>
            </div>
            <ResearchLogList entries={researchLog} />
          </aside>
        ) : null}
      </div>

      {/* Mobile / tablet slide-over drawer */}
      {mobileDrawer ? (
        <div
          className="fixed inset-0 z-50 flex justify-end xl:hidden"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            aria-label="Close drawer"
            onClick={() => setMobileDrawer(null)}
            className="fixed inset-0 bg-[#070B11]/55"
          />
          <div className="relative z-10 h-full w-full max-w-[320px] overflow-y-auto border-l border-[var(--hairline-strong)] bg-[var(--bg-canvas)] p-6">
            <div className="mb-6 flex items-center justify-between border-b border-[var(--hairline)] pb-4">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-primary)]">
                <span className="reg-mark" aria-hidden="true" />
                <span>{mobileDrawer === 'profile' ? 'Profile' : 'Research log'}</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawer(null)}
                aria-label="Close panel"
                className="press-target inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[var(--hairline-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {mobileDrawer === 'profile' ? (
              <AcademicSidebar onNavigate={() => setMobileDrawer(null)} />
            ) : (
              <ResearchLogList entries={researchLog} onNavigate={() => setMobileDrawer(null)} />
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
