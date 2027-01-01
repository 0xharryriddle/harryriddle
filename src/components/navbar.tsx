'use client'

import { Menu, Moon, Search, Sun, Sunset, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/components/theme-provider'

const secondaryLinks = [
  { href: '/knowledge', label: 'Knowledge' },
  { href: '/garden', label: 'Garden' },
  { href: '/projects', label: 'Systems' },
  { href: '/blog', label: 'Writing' },
]

const mobileMenuLinks = [
  { href: '/', label: 'Home' },
  { href: '/systems', label: 'Builder' },
  { href: '/academic', label: 'Academic' },
  ...secondaryLinks,
  { href: '/story', label: 'Story' },
  { href: '/community', label: 'Community' },
  { href: '/experience', label: 'Experience' },
  { href: '/about', label: 'About' },
  { href: '/resume', label: 'CV' },
]

export function Navbar() {
  const pathname = usePathname()
  const { lighting, cycleLighting, setPaletteOpen } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const LightingIcon = lighting === 'morning' ? Sun : lighting === 'golden' ? Sunset : Moon
  const lightingLabel =
    lighting === 'morning'
      ? 'Morning paper (switch to Golden)'
      : lighting === 'golden'
        ? 'Golden paper (switch to Night)'
        : 'Night ink (switch to Morning)'

  useEffect(() => {
    if (!mobileOpen) return

    function dismissOutside(event: PointerEvent | FocusEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        setMobileOpen(false)
      }
    }

    function handleMenuKey(event: KeyboardEvent) {
      const paletteShortcut =
        event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')
      const fromMenu = event.target instanceof Element && event.target.closest('#mobile-navigation')
      if (event.key !== 'Escape' && !(paletteShortcut && fromMenu)) return

      // Give the palette a visible opener before its window keydown handler runs.
      menuTrigger.current?.focus({ preventScroll: true })
      setMobileOpen(false)
    }

    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('focusin', dismissOutside)
    document.addEventListener('keydown', handleMenuKey)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('focusin', dismissOutside)
      document.removeEventListener('keydown', handleMenuKey)
    }
  }, [mobileOpen])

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
    <header ref={header} className="site-chrome sticky top-0 z-50 border-b border-[var(--hairline)]">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-10"
      >
        <Link
          href="/"
          aria-label="Nguyen Thai Cong — Home"
          className="flex min-h-11 shrink-0 items-center gap-2.5 text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-primary-text)]"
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
          <span className="font-editorial hidden text-lg font-medium tracking-[-0.01em] xl:inline">
            Nguyen Thai Cong
          </span>
        </Link>

        {/* Smooth Dual-Edition Pill Switcher — Sole pill focal anchor in chrome */}
        <div className="relative hidden shrink-0 grid-cols-2 items-center rounded-full border border-[var(--hairline-strong)] bg-[var(--bg-recess)] p-0.5 sm:inline-grid">
          <Link
            href="/systems"
            aria-current={activeEdition === 'builder' ? 'page' : undefined}
            className="press-target relative z-10 flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            Builder
          </Link>
          <Link
            href="/academic"
            aria-current={activeEdition === 'academic' ? 'page' : undefined}
            className="press-target relative z-10 flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            Academic
          </Link>

          {activeEdition !== null && (
            <div
              aria-hidden="true"
              className="mode-switch-active pointer-events-none absolute inset-0.5 z-20 grid grid-cols-2 items-center rounded-full bg-[var(--accent-primary)] font-medium text-[var(--accent-primary-ink)]"
              style={{
                clipPath:
                  activeEdition === 'academic'
                    ? 'inset(0 0 0 50% round 9999px)'
                    : 'inset(0 50% 0 0 round 9999px)',
              }}
            >
              <span className="flex h-full items-center justify-center whitespace-nowrap px-5 text-sm">
                Builder
              </span>
              <span className="flex h-full items-center justify-center whitespace-nowrap px-5 text-sm">
                Academic
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <div className="hidden items-center gap-1 lg:flex">
            {secondaryLinks.map((item) => {
              const active = isLinkActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full px-3 text-sm transition-colors ${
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
            className="mx-1 hidden h-4 w-px bg-[var(--hairline)] lg:inline-block"
          />

          <button
            type="button"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              setMobileOpen(false)
              setPaletteOpen(true)
            }}
            aria-label="Open command search"
            aria-haspopup="dialog"
            className="press-target inline-flex h-11 w-11 items-center justify-center gap-1.5 rounded-full text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] sm:w-auto sm:px-2.5"
          >
            <Search className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            <kbd className="hidden rounded-[4px] border border-[var(--hairline-strong)] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[var(--ink-muted)] sm:inline">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={cycleLighting}
            aria-label={lightingLabel}
            title={lightingLabel}
            className="press-target inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
          >
            <LightingIcon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </button>

          <button
            type="button"
            ref={menuTrigger}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              setMobileOpen((prev) => !prev)
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className="press-target inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!mobileOpen}
        className="absolute inset-x-0 top-full overflow-y-auto overscroll-contain border-y border-[var(--hairline)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden"
      >
        <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
          {mobileMenuLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isLinkActive(item.href) ? 'page' : undefined}
              onClick={() => {
                setMobileOpen(false)
                menuTrigger.current?.focus({ preventScroll: true })
              }}
              className="flex min-h-11 items-center text-sm text-[var(--ink-secondary)] hover:text-[var(--accent-primary-text)] aria-[current=page]:font-medium aria-[current=page]:text-[var(--accent-primary-text)] aria-[current=page]:underline aria-[current=page]:underline-offset-4"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}
