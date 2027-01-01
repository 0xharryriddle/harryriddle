import Image from 'next/image'
import { companies } from '@/data/companies'
import { education } from '@/data/education'

export const metadata = {
  title: 'Experience',
  description:
    'Nguyen Thai Cong: production engineering at Sense ERP, LearnWeb3 technical training, UIT Software Engineering degree, and systems tooling.',
}

const workingSet = [
  {
    area: 'AI and quantitative systems',
    tools: 'Python · Rust · Polars · DuckDB · PyTorch · SFT/GRPO · MCP',
  },
  {
    area: 'Protocol and verification',
    tools: 'Rust · TLA+ · Solidity · Polkadot · Smoldot · GKR / Lattice folding',
  },
  {
    area: 'Product engineering',
    tools: 'C# · ASP.NET Core · TypeScript · Next.js · Flutter · GTK4',
  },
  {
    area: 'Data and delivery',
    tools: 'PostgreSQL · SQLite · Redis · Docker · GitHub Actions · Linux',
  },
]

interface TimelineEntryProps {
  index: string
  title: string
  organization: string
  url: string
  logo?: string
  startDate: string
  endDate: string | null
  description: string
  highlights?: string[]
}

function formatPeriod(startDate: string, endDate: string | null): string {
  const start = new Date(`${startDate}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })
  const end = endDate
    ? new Date(`${endDate}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      })
    : 'Present'
  return `${start} — ${end}`
}

function TimelineEntry({
  index,
  title,
  organization,
  url,
  logo,
  startDate,
  endDate,
  description,
  highlights = [],
}: TimelineEntryProps) {
  const period = formatPeriod(startDate, endDate)

  return (
    <article className="grid gap-4 py-8 sm:grid-cols-[3rem_1fr_9.5rem] sm:py-9">
      <div className="flex items-start gap-3 sm:block">
        {logo ? (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-1.5">
            <Image
              src={logo}
              alt={`${organization} logo`}
              width={28}
              height={28}
              loading="eager"
              unoptimized
              className="h-full w-full object-contain"
            />
          </div>
        ) : (
          <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">{index}</p>
        )}
      </div>
      <div>
        <h3 className="font-serif text-xl font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
          {title}
        </h3>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="editorial-link mt-1.5 inline-block text-sm"
        >
          {organization} ↗
        </a>
        <p className="mt-2 font-mono text-xs text-[var(--ink-muted)] tabular-nums sm:hidden">
          {period}
        </p>
        <p className="mt-4 text-sm leading-7 text-[var(--ink-secondary)]">{description}</p>
        {highlights.length > 0 && (
          <ul className="mt-4 space-y-2">
            {highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-baseline gap-2.5 text-sm leading-6 text-[var(--ink-secondary)]"
              >
                <span className="reg-mark translate-y-[-1px]" aria-hidden="true" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="hidden font-mono text-xs leading-5 text-[var(--ink-muted)] tabular-nums sm:block sm:text-right">
        {period}
      </p>
    </article>
  )
}

export default function ExperiencePage() {
  const professionalWork = companies.filter(
    (entry) => entry.role !== 'Blockchain Developer Student',
  )
  const technicalTraining = companies.filter(
    (entry) => entry.role === 'Blockchain Developer Student',
  )

  return (
    <section className="mx-auto max-w-3xl px-6 pb-12 pt-12 sm:pt-16 lg:px-10">
      <header className="mb-16 max-w-2xl sm:mb-20">
        <p className="signal-label mb-4 font-mono text-xs text-[var(--ink-muted)]">
          Sense ERP · LearnWeb3 · UIT
        </p>
        <h1 className="font-serif text-4xl font-medium leading-[1.1] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          Most engineering lessons came from software somebody needed tomorrow.
        </h1>
        <p className="mt-6 text-base leading-7 text-[var(--ink-secondary)]">
          At Sense ERP, I build full-stack modules across ASP.NET Core APIs, PostgreSQL and Redis
          queries, and Flutter clients. Shipping inside an existing product teaches constraint
          discipline: preserving old data, cutting query latency, and keeping contracts legible for
          QA and the next engineer.
        </p>
        <p className="mt-4 text-base leading-7 text-[var(--ink-secondary)]">
          Earlier technical training at LearnWeb3 and my Software Engineering degree at UIT grounded
          my protocol work, which now runs alongside quantitative verification and agentic developer
          tools.
        </p>
        <p className="mt-5 font-mono text-xs leading-5 text-[var(--ink-muted)]">
          Professional work · technical training · education · working set
        </p>
      </header>

      <section className="mb-16 sm:mb-20" aria-labelledby="work-title">
        <div className="section-heading">
          <h2 id="work-title" className="font-serif text-xl font-medium">
            Professional work
          </h2>
        </div>
        <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
          {professionalWork.map((entry, index) => (
            <TimelineEntry
              key={entry.id}
              index={String(index + 1).padStart(2, '0')}
              title={entry.role}
              organization={entry.name}
              url={entry.url}
              logo={entry.logo}
              startDate={entry.startDate}
              endDate={entry.endDate}
              description={entry.description}
              highlights={entry.highlights}
            />
          ))}
        </div>
      </section>

      {technicalTraining.length > 0 && (
        <section className="mb-16 sm:mb-20" aria-labelledby="training-title">
          <div className="section-heading">
            <h2 id="training-title" className="font-serif text-xl font-medium">
              Technical training
            </h2>
          </div>
          <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
            {technicalTraining.map((entry, index) => (
              <TimelineEntry
                key={entry.id}
                index={String(index + 1).padStart(2, '0')}
                title={entry.role}
                organization={entry.name}
                url={entry.url}
                logo={entry.logo}
                startDate={entry.startDate}
                endDate={entry.endDate}
                description={entry.description}
                highlights={entry.highlights}
              />
            ))}
          </div>
        </section>
      )}

      <section className="mb-16 sm:mb-20" aria-labelledby="education-title">
        <div className="section-heading">
          <h2 id="education-title" className="font-serif text-xl font-medium">
            Education
          </h2>
        </div>
        <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
          {education.map((entry, index) => (
            <TimelineEntry
              key={entry.id}
              index={String(index + 1).padStart(2, '0')}
              title={entry.degree}
              organization={entry.institution}
              url={entry.url}
              logo={entry.logo}
              startDate={entry.startDate}
              endDate={entry.endDate}
              description={entry.description}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="working-set-title">
        <div className="section-heading">
          <h2 id="working-set-title" className="font-serif text-xl font-medium">
            Working set
          </h2>
        </div>
        <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
          {workingSet.map((group, index) => (
            <div key={group.area} className="grid gap-3 py-5 sm:grid-cols-[3rem_13rem_1fr]">
              <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="text-sm font-medium text-[var(--ink-primary)]">{group.area}</h3>
              <p className="font-mono text-xs leading-6 text-[var(--ink-secondary)]">
                {group.tools}
              </p>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}
