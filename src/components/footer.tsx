import Link from 'next/link'
import { GitHubIcon, HuggingFaceIcon, XIcon } from '@/components/brand-icons'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Builder', href: '/systems' },
  { label: 'Academic', href: '/academic' },
  { label: 'Knowledge', href: '/knowledge' },
  { label: 'Garden', href: '/garden' },
  { label: 'Systems', href: '/projects' },
  { label: 'Writing', href: '/blog' },
  { label: 'Story', href: '/story' },
  { label: 'Community', href: '/community' },
  { label: 'Experience', href: '/experience' },
  { label: 'About', href: '/about' },
  { label: 'CV', href: '/resume' },
  { label: 'RSS', href: '/rss' },
]

const externalLinks = [
  { label: 'GitHub', href: 'https://github.com/0xharryriddle', icon: GitHubIcon },
  { label: 'Hugging Face', href: 'https://huggingface.co/0xharryriddle', icon: HuggingFaceIcon },
  { label: 'X', href: 'https://x.com/0xHarryNguyenVN', icon: XIcon },
]

export default function Footer() {
  return (
    <footer className="recess-veil relative z-10 mt-20 border-t border-[var(--hairline)] py-12">
      <div className="mx-auto max-w-[1160px] space-y-6 px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-3 text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-primary-text)]"
          >
            <span className="rounded-[4px] border border-[var(--hairline-strong)] px-2 py-0.5 font-mono text-xs font-medium tracking-tight">
              N·T·C
            </span>
            <span className="font-editorial text-lg font-medium tracking-[-0.01em]">
              Nguyen Thai Cong
            </span>
          </Link>

          <nav
            aria-label="Footer navigation"
            className="grid w-full grid-cols-2 gap-x-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 min-w-11 items-center text-sm text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-primary-text)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-baseline">
          <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            Ho Chi Minh City · 10.78°N 106.70°E
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <div className="flex flex-wrap items-center gap-x-4">
              {externalLinks.map((item) => {
                const Icon = item.icon
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 min-w-11 items-center gap-1.5 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-primary-text)]"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </a>
                )
              })}
            </div>
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              Set in Newsreader, Space Grotesk, Geist and IBM Plex Mono
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
