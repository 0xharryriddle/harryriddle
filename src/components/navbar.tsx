'use client'

import { Menu, Moon, Search, Sun, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useTheme } from '@/components/theme-provider'

const secondaryLinks = [
  { href: '/knowledge', label: 'Knowledge' },
  { href: '/garden', label: 'Garden' },
  { href: '/projects', label: 'Systems' },
  { href: '/blog', label: 'Blogs' },
]

const mobileMenuLinks = [
  { href: '/', label: 'Home' },
  { href: '/systems', label: 'Builder' },
  { href: '/academic', label: 'Academic' },
  { href: '/knowledge', label: 'Knowledge' },
  { href: '/garden', label: 'Garden' },
  { href: '/story', label: 'Story' },
  { href: '/projects', label: 'Systems' },
  { href: '/blog', label: 'Blogs' },
  { href: '/experience', label: 'Experience' },
  { href: '/about', label: 'About' },
]

export function Navbar() {
  const pathname = usePathname()
  const { toggleTheme, setPaletteOpen } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isBuilder = pathname === '/' || pathname.startsWith('/systems')
  const isAcademic = pathname.startsWith('/academic') || pathname.startsWith('/research')
  const activeEdition: 'builder' | 'academic' | null = isBuilder
    ? 'builder'
    : isAcademic
      ? 'academic'
      : null

  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <header className="site-chrome sticky top-0 z-50 border-b border-[var(--hairline)]">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-10"
      >
        <Link
          href="/"
          aria-label="Nguyen Thai Cong — Home"
          className="flex shrink-0 items-center gap-2.5 text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-primary-text)]"
        >
          <svg
            viewBox="0 0 88 32"
            className="h-6 w-auto shrink-0 sm:h-7"
            fill="none"
            aria-hidden="true"
          >
            <rect x="1" y="1" width="86" height="30" stroke="currentColor" strokeWidth="1.5" />
            <path
              fill="currentColor"
              d="M 14 9 H 16.4 L 21.6 18.6 V 9 H 24 V 23 H 21.6 L 16.4 13.4 V 23 H 14 Z"
            />
            <circle cx="30" cy="16" r="1.4" fill="currentColor" />
            <path fill="currentColor" d="M 36 9 H 46 V 11.3 H 42.2 V 23 H 39.8 V 11.3 H 36 Z" />
            <circle cx="52" cy="16" r="1.4" fill="currentColor" />
            <path fill="currentColor" d="M 58 9 H 68 V 11.3 H 60.4 V 20.7 H 68 V 23 H 58 Z" />
            <rect x="75" y="7" width="4" height="4" fill="var(--accent-primary)" />
          </svg>
          <span className="hidden font-display text-sm font-medium tracking-[-0.01em] lg:inline">
            Nguyen Thai Cong
          </span>
        </Link>

        {/* Smooth Dual-Edition Pill Switcher — Sole pill focal anchor in chrome */}
        <div className="relative inline-grid h-8 shrink-0 grid-cols-2 items-center rounded-full border border-[var(--hairline-strong)] bg-[var(--bg-recess)] p-0.5 sm:h-9">
          <Link
            href="/systems"
            aria-current={activeEdition === 'builder' ? 'page' : undefined}
            className="press-target relative z-10 flex h-full items-center justify-center whitespace-nowrap px-3.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)] sm:px-5"
          >
            Builder
          </Link>
          <Link
            href="/academic"
            aria-current={activeEdition === 'academic' ? 'page' : undefined}
            className="press-target relative z-10 flex h-full items-center justify-center whitespace-nowrap px-3.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)] sm:px-5"
          >
            Academic
          </Link>

          {activeEdition !== null && (
            <div
              aria-hidden="true"
              className="mode-switch-active pointer-events-none absolute inset-0.5 z-20 grid grid-cols-2 items-center rounded-full bg-[#1C4478] font-medium text-[#FDFCF9] dark:bg-[var(--accent-primary)] dark:text-[#070B11]"
              style={{
                clipPath:
                  activeEdition === 'academic'
                    ? 'inset(0 0 0 50% round 9999px)'
                    : 'inset(0 50% 0 0 round 9999px)',
              }}
            >
              <span className="flex h-full items-center justify-center whitespace-nowrap px-3.5 text-xs sm:px-5">
                Builder
              </span>
              <span className="flex h-full items-center justify-center whitespace-nowrap px-3.5 text-xs sm:px-5">
                Academic
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <div className="hidden items-center gap-1 md:flex">
            {secondaryLinks.map((item) => {
              const active = isLinkActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? 'font-medium text-[var(--accent-primary-text)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>

          <span
            aria-hidden="true"
            className="mx-1 hidden h-4 w-px bg-[var(--hairline)] md:inline-block"
          />

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open command search"
            className="press-target inline-flex h-8 w-8 items-center justify-center gap-1.5 rounded-full text-xs text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] sm:w-auto sm:px-2.5"
          >
            <Search className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            <kbd className="hidden rounded-[4px] border border-[var(--hairline-strong)] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[var(--ink-muted)] sm:inline">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="press-target inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
          >
            <Sun className="hidden h-4 w-4 dark:block" strokeWidth={1.6} aria-hidden="true" />
            <Moon className="block h-4 w-4 dark:hidden" strokeWidth={1.6} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="press-target inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-[var(--hairline)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {mobileMenuLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`py-1 text-xs ${
                  isLinkActive(item.href)
                    ? 'font-medium text-[var(--accent-primary-text)] underline underline-offset-4'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
