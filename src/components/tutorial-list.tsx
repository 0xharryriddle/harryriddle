import Link from 'next/link'
import type { TutorialDifficulty, TutorialMetadata } from '@/app/community/utils'

interface TutorialListProps {
  tutorials: Array<{
    slug: string
    metadata: TutorialMetadata
  }>
}

const difficultyStyle: Record<TutorialDifficulty, string> = {
  beginner: 'border-[var(--signal-pass)]/30 bg-[var(--signal-pass)]/10 text-[var(--signal-pass)]',
  intermediate:
    'border-[var(--accent-cobalt)]/30 bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]',
  advanced:
    'border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]',
}

const difficultyLabel: Record<TutorialDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

function DifficultyBadge({ difficulty }: { difficulty: TutorialDifficulty }) {
  return (
    <span
      className={`rounded-[3px] border px-2 py-0.5 font-mono text-xs ${difficultyStyle[difficulty]}`}
    >
      {difficultyLabel[difficulty]}
    </span>
  )
}

function StatusIndicator({ status }: { status: string }) {
  const colors: Record<string, string> = {
    published: 'bg-[var(--signal-pass)]',
    'in-progress': 'bg-[var(--accent-secondary)]',
    'coming-soon': 'bg-[var(--ink-muted)]',
  }

  const labels: Record<string, string> = {
    published: 'Published',
    'in-progress': 'In progress',
    'coming-soon': 'Planned',
  }

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)]">
      <span className={`h-1.5 w-1.5 rounded-full ${colors[status] ?? 'bg-[var(--ink-muted)]'}`} />
      {labels[status] ?? status}
    </span>
  )
}

export function TutorialList({ tutorials }: TutorialListProps) {
  const published = tutorials.filter((t) => t.metadata.status === 'published')
  const inProgress = tutorials.filter((t) => t.metadata.status === 'in-progress')
  const comingSoon = tutorials.filter(
    (t) => t.metadata.status === 'coming-soon' || !t.metadata.status,
  )

  const renderCards = (items: typeof tutorials, clickable: boolean) =>
    items.map((tutorial) => {
      const card = (
        <div
          className={`rounded-[3px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 transition-colors ${
            clickable ? 'hover:border-[var(--hairline-strong)]' : ''
          }`}
        >
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3 className="font-serif text-lg font-medium leading-tight text-[var(--ink-primary)]">
              {tutorial.metadata.title}
            </h3>
            <DifficultyBadge difficulty={tutorial.metadata.difficulty} />
          </div>
          <p className="mb-4 line-clamp-2 text-xs leading-5 text-[var(--ink-secondary)]">
            {tutorial.metadata.summary}
          </p>
          <div className="flex items-center justify-between gap-3 border-t border-[var(--hairline)] pt-3">
            <div className="flex items-center gap-3 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              {tutorial.metadata.duration && <span>{tutorial.metadata.duration}</span>}
              <span>{tutorial.metadata.publishedAt}</span>
            </div>
            <StatusIndicator status={tutorial.metadata.status} />
          </div>
        </div>
      )

      if (clickable) {
        return (
          <Link
            key={tutorial.slug}
            href={`/community/tutorials/${tutorial.slug}`}
            className="block"
          >
            {card}
          </Link>
        )
      }

      return <div key={tutorial.slug}>{card}</div>
    })

  return (
    <div className="space-y-8">
      {published.length > 0 && (
        <div>
          <h3 className="mb-3 font-mono text-xs text-[var(--ink-muted)]">Published</h3>
          <div className="grid gap-4 sm:grid-cols-2">{renderCards(published, true)}</div>
        </div>
      )}

      {inProgress.length > 0 && (
        <div>
          <h3 className="mb-3 font-mono text-xs text-[var(--ink-muted)]">In progress</h3>
          <div className="grid gap-4 sm:grid-cols-2">{renderCards(inProgress, false)}</div>
        </div>
      )}

      {comingSoon.length > 0 && (
        <div>
          <h3 className="mb-3 font-mono text-xs text-[var(--ink-muted)]">Planned</h3>
          <div className="grid gap-4 sm:grid-cols-2">{renderCards(comingSoon, false)}</div>
        </div>
      )}

      {tutorials.length === 0 && (
        <p className="py-6 text-center text-sm text-[var(--ink-muted)]">
          No tutorials published yet
        </p>
      )}
    </div>
  )
}
