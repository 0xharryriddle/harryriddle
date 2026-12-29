'use client'

import { FileText, Rss, Star } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { GitHubIcon, HuggingFaceIcon, XIcon } from '@/components/brand-icons'
import { openSourceWork } from '@/data/openSourceWork'

interface AcademicSidebarProps {
  onNavigate?: () => void
}

interface GitHubRepoSummary {
  full_name?: string
  stargazers_count?: number
}

const profileLinks = [
  {
    label: 'GitHub',
    href: 'https://github.com/0xharryriddle',
    icon: GitHubIcon,
    kind: 'external' as const,
  },
  {
    label: 'Hugging Face',
    href: 'https://huggingface.co/0xharryriddle',
    icon: HuggingFaceIcon,
    kind: 'external' as const,
  },
  {
    label: 'X',
    href: 'https://x.com/0xHarryNguyenVN',
    icon: XIcon,
    kind: 'external' as const,
  },
  {
    label: 'CV / Experience',
    href: '/experience',
    icon: FileText,
    kind: 'internal' as const,
  },
  {
    label: 'RSS Feed',
    href: '/rss',
    icon: Rss,
    kind: 'route' as const,
  },
]

export function AcademicSidebar({ onNavigate }: AcademicSidebarProps) {
  const [starsByRepo, setStarsByRepo] = useState<Record<string, number>>({})

  useEffect(() => {
    const controller = new AbortController()

    async function loadStars() {
      try {
        const response = await fetch(
          'https://api.github.com/users/0xharryriddle/repos?per_page=100&type=owner',
          {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          },
        )
        if (!response.ok) return

        const payload: unknown = await response.json()
        if (!Array.isArray(payload)) return

        const nextStars: Record<string, number> = {}
        for (const item of payload) {
          if (item && typeof item === 'object') {
            const repo = item as GitHubRepoSummary
            if (typeof repo.full_name === 'string' && typeof repo.stargazers_count === 'number') {
              nextStars[repo.full_name.toLowerCase()] = repo.stargazers_count
            }
          }
        }
        setStarsByRepo(nextStars)
      } catch {
        // Fallback stars remain displayed on abort or rate limit.
      }
    }

    loadStars()

    return () => {
      controller.abort()
    }
  }, [])

  return (
    <div className="flex flex-col gap-7">
      <div>
        <div className="surface-veil inline-flex items-center gap-3 rounded-[8px] border border-[var(--hairline-strong)] px-3.5 py-2.5 text-[var(--ink-primary)]">
          <svg
            viewBox="0 0 88 32"
            width={72}
            height={26}
            fill="none"
            role="img"
            aria-label="Nguyen Thai Cong monogram"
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
        </div>

        <p className="mt-4 font-serif text-[1.4rem] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)]">
          Nguyen Thai Cong
        </p>
        <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">0xharryriddle</p>

        <div className="mt-3 space-y-0.5 text-[0.8125rem] leading-5 text-[var(--ink-secondary)]">
          <p>Independent Researcher &amp; Systems Engineer</p>
          <p className="text-[var(--ink-muted)]">B.S. Software Engineering · UIT (VNU-HCM)</p>
        </div>
      </div>

      <nav
        aria-label="Academic profiles and feeds"
        className="border-t border-[var(--hairline)] pt-5"
      >
        <ul className="space-y-1">
          {profileLinks.map((item) => {
            const Icon = item.icon
            const linkClassName =
              'flex h-8 items-center gap-2.5 rounded-[3px] px-2 -mx-2 text-sm text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)]/70 hover:text-[var(--ink-primary)]'

            return (
              <li key={item.label}>
                {item.kind === 'internal' ? (
                  <Link href={item.href} onClick={onNavigate} className={linkClassName}>
                    <Icon
                      className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                ) : item.kind === 'route' ? (
                  <a href={item.href} onClick={onNavigate} className={linkClassName}>
                    <Icon
                      className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClassName}
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      <section
        aria-labelledby="sidebar-oss-title"
        className="border-t border-[var(--hairline)] pt-5"
      >
        <h2 id="sidebar-oss-title" className="mb-3 text-xs font-medium text-[var(--ink-muted)]">
          Public repositories
        </h2>
        <ul className="space-y-1.5">
          {openSourceWork.map((item) => {
            const stars = starsByRepo[item.repo.toLowerCase()] ?? item.fallbackStars
            return (
              <li key={item.name}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-8 items-center justify-between gap-3 rounded-[3px] px-2 -mx-2 transition-colors duration-150 hover:bg-[var(--bg-subtle)]/70"
                >
                  <span className="truncate text-[0.8125rem] text-[var(--ink-primary)] transition-colors duration-150 group-hover:text-[var(--accent-cobalt)]">
                    {item.name}
                  </span>
                  {stars > 0 ? (
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      <Star className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>{stars}</span>
                    </span>
                  ) : (
                    <span className="shrink-0 font-mono text-[11px] text-[var(--ink-muted)]">
                      {item.stack}
                    </span>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
