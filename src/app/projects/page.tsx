import Link from 'next/link'
import { experiments } from '@/data/experiments'

export const metadata = {
  title: 'Experiments',
  description: 'Code experiments by Nguyen Thai Cong: a Polkadot light-client application, a private local AI cluster, and an unfinished L2 node sketch.',
}

export default function ProjectsPage() {
  return (
    <section className="mx-auto max-w-3xl pb-8 pt-16 sm:pt-24">
      <header className="mb-16 max-w-2xl sm:mb-20">
        <p className="signal-label mb-5 font-mono text-xs text-[var(--accent)]">Repositories with a question attached</p>
        <h1 className="text-4xl font-medium tracking-[-0.035em] text-[var(--text-primary)] sm:text-5xl">
          Experiments
        </h1>
        <p className="mt-6 text-lg leading-8 text-[var(--text-secondary)]">
          The voting-escrow demo began because reading Smoldot was not enough; I wanted to see whether
          a browser could use Polkadot without outsourcing its view of the chain. Axon Cluster came from
          a different annoyance: a low-power machine could not run the model I wanted, while a stronger
          machine sat idle on the same local network.
        </p>
        <p className="mt-5 text-base leading-8 text-[var(--text-secondary)]">
          Kaizen is the least finished of the three. I started it to see how quickly an L2 sketch in Go
          runs into unanswered decisions about execution, proving, and settlement. Each entry says what
          exists in the repository because a convincing README can make a scaffold look finished long
          before the hard parts have been tested.
        </p>
      </header>

      <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {experiments.map((experiment) => (
          <article key={experiment.index} className="grid gap-6 py-10 sm:grid-cols-[3rem_1fr] sm:py-12">
            <p className="font-mono text-xs text-[var(--text-muted)]">{experiment.index}</p>
            <div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <h2 className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">
                  {experiment.title}
                </h2>
                <p className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
                  {experiment.status}
                </p>
              </div>

              <dl className="mt-8 grid gap-6 text-sm leading-7 sm:grid-cols-[7rem_1fr] sm:gap-y-5">
                <dt className="font-mono text-xs text-[var(--text-muted)]">Question</dt>
                <dd className="text-[var(--text-primary)]">{experiment.question}</dd>

                <dt className="font-mono text-xs text-[var(--text-muted)]">Method</dt>
                <dd className="text-[var(--text-secondary)]">{experiment.method}</dd>

                <dt className="font-mono text-xs text-[var(--text-muted)]">Evidence</dt>
                <dd className="text-[var(--text-secondary)]">{experiment.evidence}</dd>

                <dt className="font-mono text-xs text-[var(--text-muted)]">Current limit</dt>
                <dd className="text-[var(--text-secondary)]">{experiment.limitation}</dd>
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
                <Link className="editorial-link" href={`/projects/${experiment.slug}`}>
                  Read full experiment →
                </Link>
                {experiment.links.map((link) =>
                  link.external ? (
                    <a
                      key={link.href}
                      className="editorial-link"
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label} ↗
                    </a>
                  ) : (
                    <Link key={link.href} className="editorial-link" href={link.href}>
                      {link.label} →
                    </Link>
                  ),
                )}
              </div>

              <p className="mt-6 font-mono text-xs leading-6 text-[var(--text-muted)]">
                {experiment.tags.join(' · ')}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
