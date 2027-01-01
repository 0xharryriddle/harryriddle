import { Rss } from 'lucide-react'
import Link from 'next/link'
import { formatDate, getAllBlogPosts } from '@/app/blog/utils'
import { BlogArchive, type SerializedBlogPost } from '@/components/blog-archive'

export const metadata = {
  title: 'Blogs',
  description:
    'Technical essays by Nguyen Thai Cong on agentic AI, prompt and context engineering, quantitative systems, verification, and Polkadot light clients.',
}

export default async function BlogPage() {
  const posts = await getAllBlogPosts()
  const totalMinutes = posts.reduce((acc, post) => acc + post.readingTime, 0)
  const chronicleCount = posts.filter((post) => post.kind === 'bolt').length
  const reflectionCount = posts.filter((post) => post.kind === 'flower').length

  const serializedPosts: SerializedBlogPost[] = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
    formattedDate: formatDate(post.publishedAt, false),
    summary: post.summary,
    tags: post.tags,
    readingTime: post.readingTime,
    kind: post.kind,
    interactive: post.interactive,
  }))

  return (
    <section className="mx-auto max-w-4xl px-5 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-10">
      <header className="mb-6">
        <p className="mb-3 inline-flex items-center gap-2 font-mono text-[13px] text-[var(--ink-muted)]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[var(--accent-primary)]"
          />
          <span>Writing · Technical essays</span>
        </p>
        <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          Blogs
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-7 text-[var(--ink-secondary)] sm:text-lg">
          Essays on agentic AI, specification engineering, protocol verification, and systems
          tradeoffs worth keeping after a release.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--hairline)] pt-4 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
          <span>
            {posts.length} {posts.length === 1 ? 'essay' : 'essays'}
          </span>
          <span>
            {chronicleCount} {chronicleCount === 1 ? 'chronicle' : 'chronicles'}
          </span>
          <span>
            {reflectionCount} {reflectionCount === 1 ? 'reflection' : 'reflections'}
          </span>
          <span>{totalMinutes} min total reading</span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-5 text-sm text-[var(--ink-secondary)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
          <Link
            href="/rss"
            className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-primary-text)]"
          >
            <Rss className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>RSS feed</span>
          </Link>
          <Link
            href="/knowledge"
            className="text-[var(--accent-cobalt)] transition-colors hover:underline"
          >
            Knowledge Vault →
          </Link>
          <a
            href="/AGENTS-STUDY.md"
            className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-primary-text)] hover:underline"
          >
            Agent study guide
          </a>
        </div>
      </header>

      <BlogArchive posts={serializedPosts} />
    </section>
  )
}
