import Link from 'next/link'
import { formatDate, getAllBlogPosts } from '@/app/blog/utils'

export async function BlogPosts({ limit }: { limit?: number }) {
  const allPosts = await getAllBlogPosts()
  const posts = limit ? allPosts.slice(0, limit) : allPosts

  return (
    <div className="flex flex-col divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
      {posts.map((post) => (
        <Link
          key={post.slug}
          href={`/blog/${post.slug}`}
          className="group grid gap-1.5 py-4 transition-colors sm:grid-cols-[8.5rem_1fr_auto] sm:items-baseline sm:gap-4"
        >
          <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            {formatDate(post.publishedAt, false)}
          </p>
          <p className="font-medium tracking-[-0.01em] text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-primary-text)]">
            {post.title} <span aria-hidden="true">→</span>
          </p>
          <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            {post.readingTime} min read
          </span>
        </Link>
      ))}
    </div>
  )
}
