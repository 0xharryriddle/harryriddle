import { FileText } from 'lucide-react'
import Link from 'next/link'

export const metadata = {
  title: 'Resume',
  description: 'Curriculum vitae overview and links to Nguyen Thai Cong work.',
}

export default function ResumePage() {
  return (
    <section className="mx-auto max-w-3xl px-6 pb-12 pt-12 sm:pt-16 lg:px-10">
      <header className="mb-10">
        <p className="signal-label mb-4 font-mono text-xs text-[var(--ink-muted)]">
          Curriculum vitae
        </p>
        <h1 className="font-serif text-4xl font-medium tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          Resume and CV
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--ink-secondary)]">
          A printable PDF is held back while active manuscripts and software systems remain in
          motion. For the current record of engineering and research work, inspect{' '}
          <Link href="/experience" className="prose-link">
            experience
          </Link>
          ,{' '}
          <Link href="/projects" className="prose-link">
            systems
          </Link>
          , and the{' '}
          <Link href="/academic" className="prose-link">
            academic profile
          </Link>
          .
        </p>
      </header>

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <div className="border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
          <p className="font-mono text-xs text-[var(--ink-muted)]">Education</p>
          <p className="mt-2 font-serif text-2xl font-medium text-[var(--ink-primary)] tabular-nums">
            B.S. 2025
          </p>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">Software Engineering · UIT</p>
        </div>
        <div className="border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
          <p className="font-mono text-xs text-[var(--ink-muted)]">Focus</p>
          <p className="mt-2 font-serif text-2xl font-medium text-[var(--ink-primary)]">
            AI &amp; Quant
          </p>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Agents, Rust &amp; formal systems
          </p>
        </div>
        <div className="border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
          <p className="font-mono text-xs text-[var(--ink-muted)]">Location</p>
          <p className="mt-2 font-serif text-2xl font-medium text-[var(--ink-primary)]">HCMC</p>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">Ho Chi Minh City, Vietnam</p>
        </div>
      </div>

      <div className="border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-10 text-center">
        <FileText
          className="mx-auto mb-3 h-7 w-7 text-[var(--ink-muted)]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h2 className="font-serif text-2xl font-medium text-[var(--ink-primary)]">PDF edition</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[var(--ink-secondary)]">
          A formatted CV export will be posted once current manuscripts and system links stabilize.
        </p>
        <span className="mt-4 inline-block border border-[var(--hairline-strong)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs text-[var(--ink-muted)]">
          Coming soon
        </span>
      </div>
    </section>
  )
}
