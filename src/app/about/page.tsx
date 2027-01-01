import { BookOpen, Code2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { GitHubIcon, HuggingFaceIcon, XIcon } from '@/components/brand-icons'
import { companies } from '@/data/companies'
import { education } from '@/data/education'
import { techStack } from '@/data/techStacks'

function formatPeriodDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`)
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export const metadata = {
  title: 'About',
  description:
    'About Nguyen Thai Cong: independent researcher and systems engineer in Ho Chi Minh City working on AI agents, quantitative verification, and consensus protocols.',
}

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-14 px-6 pb-12 pt-12 sm:pt-16 lg:px-10">
      <header>
        <p className="signal-label mb-5 font-mono text-xs text-[var(--ink-muted)]">
          Ho Chi Minh City · Software engineering and protocol research
        </p>

        <div className="mb-6">
          <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
            Nguyen Thai Cong
          </h1>
          <p className="mt-1.5 font-mono text-xs text-[var(--ink-muted)]">
            0xharryriddle · Systems Engineer &amp; Independent Researcher
          </p>
        </div>

        <div className="max-w-2xl space-y-4 text-base leading-7 text-[var(--ink-secondary)]">
          <p>
            I build deterministic software across quantitative research infrastructure, from-scratch
            AI platform tooling, and cross-chain verification systems. Production engineering at{' '}
            <a
              href="https://www.senseerp.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="prose-link"
            >
              Sense ERP
            </a>{' '}
            trained me to care about what fails after deployment: legacy schemas, slow queries, and
            workflows that cannot be rewritten from scratch.
          </p>
          <p>
            After completing my B.S. in Software Engineering at{' '}
            <a
              href="https://www.uit.edu.vn/"
              target="_blank"
              rel="noopener noreferrer"
              className="prose-link"
            >
              UIT (VNU-HCM)
            </a>{' '}
            with a thesis on in-browser Substrate light clients, my work expanded into verifiable
            backtesting (
            <Link href="/projects/vietquant" className="prose-link">
              VietQuant
            </Link>{' '}
            and{' '}
            <Link href="/projects/tread-quant" className="prose-link">
              Tread-Quant
            </Link>
            ), prediction-market agent tooling (
            <Link href="/projects/hermes-pmxt" className="prose-link">
              hermes-pmxt
            </Link>
            ), and formal consensus/bridge boundaries (
            <Link href="/projects/sage" className="prose-link">
              SAGE
            </Link>{' '}
            and{' '}
            <Link href="/projects/lattice-bridge" className="prose-link">
              LatticeBridge
            </Link>
            ).
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/academic"
            className="press-target inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 text-sm font-medium text-[var(--accent-primary-ink)] hover:opacity-90"
          >
            <BookOpen className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Academic profile
          </Link>
          <Link
            href="/projects"
            className="press-target surface-veil inline-flex h-10 items-center gap-2 rounded-full border border-[var(--hairline-strong)] px-5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Code2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Systems catalog
          </Link>
        </div>
      </header>

      <section aria-labelledby="stack-title">
        <div className="section-heading">
          <h2 id="stack-title" className="font-serif text-xl font-medium">
            Tools and stack
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {techStack.map(({ category, items }) => (
            <div
              key={category}
              className="surface-veil rounded-[12px] border border-[var(--hairline)] p-5"
            >
              <h3 className="mb-3 font-mono text-xs text-[var(--ink-muted)]">{category}</h3>
              <div className="flex flex-wrap gap-1.5">
                {items.map((item) => (
                  <span
                    key={item}
                    className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-xs text-[var(--ink-secondary)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="timeline-title">
        <div className="section-heading">
          <h2 id="timeline-title" className="font-serif text-xl font-medium">
            Work and education
          </h2>
        </div>
        <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
          {companies.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-4 py-5 transition-colors"
            >
              {item.logo ? (
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-1.5">
                  <Image
                    src={item.logo}
                    alt={`${item.name} logo`}
                    width={32}
                    height={32}
                    loading="eager"
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : null}
              <div className="min-w-0 flex-1">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <div>
                    <h3 className="font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
                      {item.name} ↗
                    </h3>
                    <p className="text-sm text-[var(--ink-secondary)]">{item.role}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                    {formatPeriodDate(item.startDate)} —{' '}
                    {item.endDate ? formatPeriodDate(item.endDate) : 'Present'}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)]">
                  {item.description}
                </p>
              </div>
            </a>
          ))}
          {education.map((item) => (
            <a
              key={`edu-${item.id}`}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-4 py-5 transition-colors"
            >
              {item.logo ? (
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-1.5">
                  <Image
                    src={item.logo}
                    alt={`${item.institution} logo`}
                    width={32}
                    height={32}
                    loading="eager"
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : null}
              <div className="min-w-0 flex-1">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <div>
                    <h3 className="font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
                      {item.institution} ↗
                    </h3>
                    <p className="text-sm text-[var(--ink-secondary)]">{item.degree}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                    {formatPeriodDate(item.startDate)} —{' '}
                    {item.endDate ? formatPeriodDate(item.endDate) : 'Present'}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)]">
                  {item.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="connect-title">
        <div className="section-heading">
          <h2 id="connect-title" className="font-serif text-xl font-medium">
            Elsewhere
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/0xharryriddle"
            target="_blank"
            rel="noopener noreferrer"
            className="press-target surface-veil inline-flex h-10 items-center gap-2 rounded-full border border-[var(--hairline-strong)] px-4 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <GitHubIcon className="h-4 w-4" />
            <span>GitHub</span>
          </a>
          <a
            href="https://huggingface.co/0xharryriddle"
            target="_blank"
            rel="noopener noreferrer"
            className="press-target surface-veil inline-flex h-10 items-center gap-2 rounded-full border border-[var(--hairline-strong)] px-4 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <HuggingFaceIcon className="h-4 w-4" />
            <span>Hugging Face</span>
          </a>
          <a
            href="https://x.com/0xHarryNguyenVN"
            target="_blank"
            rel="noopener noreferrer"
            className="press-target surface-veil inline-flex h-10 items-center gap-2 rounded-full border border-[var(--hairline-strong)] px-4 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <XIcon className="h-3.5 w-3.5" />
            <span>@0xHarryNguyenVN</span>
          </a>
        </div>
      </section>
    </section>
  )
}
