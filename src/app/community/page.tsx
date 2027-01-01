import { Mic, Users } from 'lucide-react'
import { getTutorials } from '@/app/community/utils'
import { TutorialList } from '@/components/tutorial-list'

export const metadata = {
  title: 'Community',
  description: 'Working tutorials, technical walkthroughs, and notes from Nguyen Thai Cong.',
}

function ComingSoonSection({
  title,
  description,
  icon,
}: {
  title: string
  description: string
  icon: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-6 py-10 text-center">
      <div className="mb-3 text-[var(--ink-muted)]">{icon}</div>
      <h3 className="mb-1.5 font-medium text-[var(--ink-primary)]">{title}</h3>
      <p className="max-w-sm text-sm leading-6 text-[var(--ink-secondary)]">{description}</p>
      <span className="mt-4 rounded-md border border-[var(--hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs text-[var(--ink-muted)]">
        Coming soon
      </span>
    </div>
  )
}

export default function CommunityPage() {
  const tutorials = getTutorials()

  return (
    <section className="mx-auto max-w-3xl space-y-12 px-6 pb-8 pt-12 sm:pt-16 lg:px-10">
      <header>
        <p className="signal-label mb-4 font-mono text-xs text-[var(--ink-muted)]">
          Notes that became tutorials
        </p>
        <h1 className="font-serif text-4xl font-medium tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          Learning and community
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--ink-secondary)]">
          I write a tutorial when I have had to reconstruct the same setup more than once. The first
          series covers Substrate development and Polkadot clients because those were the topics
          where a missing chain specification, version mismatch, or vague example could cost an
          evening.
        </p>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--ink-secondary)]">
          These are working guides rather than a formal course. Commands and failure points stay
          close to the code, while speaking and mentorship stay empty until confirmed.
        </p>
        <p className="mt-5 font-mono text-xs leading-5 text-[var(--ink-muted)]">
          Published guides open below. Planned topics remain visible for context.
        </p>
      </header>

      <div>
        <div className="section-heading">
          <h2>Tutorial series</h2>
        </div>
        <TutorialList tutorials={tutorials} />
      </div>

      <div>
        <div className="section-heading">
          <h2>Speaking engagements</h2>
        </div>
        <ComingSoonSection
          title="Conferences and workshops"
          description="Confirmed talks, workshops, and technical panels will be listed here with slides and repositories."
          icon={<Mic className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />}
        />
      </div>

      <div>
        <div className="section-heading">
          <h2>Mentorship</h2>
        </div>
        <ComingSoonSection
          title="Mentoring and technical reviews"
          description="Availability for systems engineering reviews and student mentorship will appear here when scheduled."
          icon={<Users className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />}
        />
      </div>
    </section>
  )
}
