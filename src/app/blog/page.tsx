import Link from 'next/link'
import { formatDate, getAllBlogPosts } from '@/app/blog/utils'

export const metadata = {
  title: 'Blogs',
  description:
    'Technical blog posts by Nguyen Thai Cong on quantitative systems, agentic AI, Polkadot light clients, and implementation details.',
}

export default async function BlogPage() {
  const posts = await getAllBlogPosts()

  return (
    <section className="mx-auto max-w-3xl px-6 pb-12 pt-14 sm:pt-20 lg:px-10">
      <header className="mb-14 max-w-2xl sm:mb-16">
        <p className="signal-label mb-4 font-mono text-xs text-[var(--ink-muted)]">
          Technical blog posts
        </p>
        <h1 className="font-editorial text-4xl font-medium tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          Blogs
        </h1>
        <p className="mt-6 text-lg leading-8 text-[var(--ink-secondary)]">
          Technical blog posts documenting architecture tradeoffs, protocol internals, and
          implementation details worth keeping after a release.
        </p>
      </header>

      <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
        {posts.map((post, index) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group grid gap-4 py-8 transition-colors sm:grid-cols-[3rem_1fr_10.5rem] sm:py-10"
          >
            <p className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
              {String(index + 1).padStart(2, '0')}
            </p>
            <div>
              <h2 className="font-editorial text-xl font-medium tracking-[-0.015em] text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-cobalt)] sm:text-[1.35rem]">
                {post.title}{' '}
                <span aria-hidden="true" className="text-[var(--ink-muted)]">
                  →
                </span>
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-[var(--ink-secondary)]">{post.summary}</p>
              <div className="mt-4 font-mono text-xs leading-6 text-[var(--ink-muted)]">
                {post.tags.length > 0 && <span>{post.tags.join(' · ')}</span>}
                <span className="sm:hidden">
                  {post.tags.length > 0 ? ' · ' : ''}
                  <time className="tabular-nums">{formatDate(post.publishedAt, false)}</time>
                  {' · '}
                  <span className="tabular-nums">{post.readingTime} min read</span>
                </span>
              </div>
            </div>
            <div className="hidden text-right font-mono text-xs tabular-nums text-[var(--ink-muted)] sm:block">
              <time className="block">{formatDate(post.publishedAt, false)}</time>
              <span className="mt-1 block">{post.readingTime} min read</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
