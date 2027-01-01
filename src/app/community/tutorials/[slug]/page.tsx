import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate } from '@/app/blog/utils'
import type { TutorialDifficulty } from '@/app/community/utils'
import { getTutorials } from '@/app/community/utils'
import { CustomMDX } from '@/components/mdx'

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://0xharryriddle.dev'

export async function generateStaticParams() {
  const tutorials = getTutorials()
  return tutorials.filter((t) => t.metadata.status !== 'coming-soon').map((t) => ({ slug: t.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const tutorial = getTutorials().find((t) => t.slug === params.slug)
  if (!tutorial) return

  const { title, summary: description } = tutorial.metadata
  const ogImage = `${baseUrl}/og?title=${encodeURIComponent(title)}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      url: `${baseUrl}/community/tutorials/${tutorial.slug}`,
      images: [{ url: ogImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  }
}

function DifficultyBadge({ difficulty }: { difficulty: TutorialDifficulty }) {
  const styles: Record<TutorialDifficulty, string> = {
    beginner: 'border-[var(--signal-pass)]/30 bg-[var(--signal-pass)]/10 text-[var(--signal-pass)]',
    intermediate:
      'border-[var(--accent-cobalt)]/30 bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]',
    advanced:
      'border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]',
  }

  const labels: Record<TutorialDifficulty, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
  }

  return (
    <span className={`rounded-[3px] border px-2 py-0.5 font-mono text-xs ${styles[difficulty]}`}>
      {labels[difficulty]}
    </span>
  )
}

export default function TutorialPage({ params }: { params: { slug: string } }) {
  const tutorial = getTutorials().find((t) => t.slug === params.slug)

  if (!tutorial || tutorial.metadata.status === 'coming-soon') {
    notFound()
  }

  return (
    <section className="mx-auto max-w-3xl px-6 pb-12 pt-10 sm:pt-14 lg:px-10">
      <Link
        href="/community"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        Back to community
      </Link>

      <header className="mb-10 border-b border-[var(--hairline)] pb-8">
        <h1 className="title font-serif text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          {tutorial.metadata.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <DifficultyBadge difficulty={tutorial.metadata.difficulty} />
          <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            {tutorial.metadata.duration}
          </span>
          <span className="text-[var(--hairline-strong)]" aria-hidden="true">
            ·
          </span>
          <time className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            {formatDate(tutorial.metadata.publishedAt)}
          </time>
        </div>

        {tutorial.metadata.tags && tutorial.metadata.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tutorial.metadata.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[var(--hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-xs text-[var(--ink-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <article className="prose max-w-none">
        <CustomMDX source={tutorial.content} />
      </article>

      <footer className="mt-12 border-t border-[var(--hairline)] pt-6">
        <Link href="/community" className="editorial-link font-mono text-xs">
          ← Tutorial index
        </Link>
      </footer>
    </section>
  )
}
