'use client'

import { ArrowRight, Play, Search, Sprout, Zap } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import type { BlogPostKind } from '@/app/blog/utils'

export interface SerializedBlogPost {
  slug: string
  title: string
  publishedAt: string
  formattedDate: string
  summary: string
  tags: string[]
  readingTime: number
  kind: BlogPostKind
  interactive: boolean
}

function PostKindBadge({ kind }: { kind: BlogPostKind }) {
  if (kind === 'flower') {
    return (
      <span className="inline-flex items-center gap-1 text-[var(--signal-pass)]">
        <Sprout className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
        <span>Reflection</span>
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 text-[var(--ink-secondary)]">
      <Zap className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
      <span>Chronicle</span>
    </span>
  )
}

function InteractiveBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-[var(--accent-cobalt)]">
      <Play className="h-2.5 w-2.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
      <span>Interactive</span>
    </span>
  )
}

export function BlogArchive({ posts }: { posts: SerializedBlogPost[] }) {
  const searchRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [activeKind, setActiveKind] = useState<'all' | BlogPostKind>('all')
  const [activeTag, setActiveTag] = useState<string>('All')

  const kindCounts = useMemo(() => {
    let bolt = 0
    let flower = 0
    for (const post of posts) {
      if (post.kind === 'flower') flower += 1
      else bolt += 1
    }
    return { bolt, flower }
  }, [posts])

  const tagCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const post of posts) {
      for (const tag of post.tags) {
        map.set(tag, (map.get(tag) ?? 0) + 1)
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [posts])

  const isFiltered = query.trim().length > 0 || activeTag !== 'All' || activeKind !== 'all'

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return posts.filter((post) => {
      if (activeKind !== 'all' && post.kind !== activeKind) return false
      if (activeTag !== 'All' && !post.tags.includes(activeTag)) return false
      if (!q) return true
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [posts, query, activeKind, activeTag])

  const kinds = [
    { id: 'all', label: 'All', count: posts.length, icon: null, title: 'All essays' },
    {
      id: 'bolt',
      label: 'Chronicles',
      count: kindCounts.bolt,
      icon: Zap,
      title: 'Empirical builds, benchmarks, and proofs',
    },
    {
      id: 'flower',
      label: 'Reflections',
      count: kindCounts.flower,
      icon: Sprout,
      title: 'Principles, year reviews, and field notes',
    },
  ] as const

  return (
    <div>
      <div className="space-y-3 border-b border-[var(--hairline-strong)] pb-2">
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, topic, or tag"
              aria-label="Search blog essays"
              className="h-11 w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-surface)] pl-10 pr-3 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)]"
            />
          </div>
          <select
            aria-label="Filter essays by tag"
            value={activeTag}
            onChange={(event) => setActiveTag(event.target.value)}
            className="h-11 w-full min-w-0 rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 text-base text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
          >
            <option value="All">All tags ({posts.length})</option>
            {tagCounts.map(([tag, count]) => (
              <option key={tag} value={tag}>
                {tag} ({count})
              </option>
            ))}
          </select>
        </div>
        <fieldset className="grid min-w-0 grid-cols-[auto_1fr_1fr] gap-1.5 sm:flex">
          <legend className="sr-only">Filter essays by kind</legend>
          {kinds.map(({ id, label, count, icon: Icon, title }) => (
            <button
              key={id}
              type="button"
              title={title}
              aria-pressed={activeKind === id}
              onClick={() => setActiveKind(id)}
              className={`press-target inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border px-2 text-sm font-medium transition-colors sm:px-3 ${
                activeKind === id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                  : 'border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {Icon ? <Icon className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" /> : null}
              {label}
              <span className="hidden font-mono text-xs tabular-nums sm:inline">{count}</span>
            </button>
          ))}
        </fieldset>
        <div className="flex min-h-11 items-center justify-between gap-2 text-sm">
          <output aria-live="polite" className="font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
            {filteredPosts.length} of {posts.length} {posts.length === 1 ? 'essay' : 'essays'}
          </output>
          <button
            type="button"
            disabled={!isFiltered && !query}
            onClick={() => {
              setQuery('')
              setActiveKind('all')
              setActiveTag('All')
              searchRef.current?.focus()
            }}
            className="press-target min-h-11 text-[var(--accent-primary-text)] underline-offset-4 hover:underline disabled:text-[var(--ink-muted)] disabled:no-underline"
          >
            Reset filters
          </button>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <p className="py-10 text-base text-[var(--ink-secondary)]">
          No essays match these filters. Try a broader search or reset the filters.
        </p>
      ) : (
        <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
          {filteredPosts.map((post, index) => {
            const featured = !isFiltered && index === 0
            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group block py-6 [overflow-wrap:anywhere] sm:py-8"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
                  <span className="text-[var(--accent-primary-text)]">
                    {featured ? 'Latest essay' : String(index + 1).padStart(2, '0')}
                  </span>
                  <PostKindBadge kind={post.kind} />
                  {post.interactive ? <InteractiveBadge /> : null}
                  <span className="sm:ml-auto">
                    <time dateTime={post.publishedAt}>{post.formattedDate}</time>
                    {' · '}
                    {post.readingTime} min read
                  </span>
                </div>
                <h2
                  className={`mt-3 font-serif font-medium leading-tight tracking-[-0.015em] text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-cobalt)] ${
                    featured ? 'text-[1.75rem] sm:text-[2.15rem]' : 'text-2xl sm:text-[1.65rem]'
                  }`}
                >
                  {post.title}
                </h2>
                <p className="mt-2 max-w-[68ch] text-base leading-7 text-[var(--ink-secondary)]">
                  {post.summary}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[13px] leading-5 text-[var(--ink-muted)]">
                  {post.tags.length > 0 && <span>{post.tags.join(' · ')}</span>}
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent-primary-text)]">
                    Read essay
                    <ArrowRight className="folio-arrow h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
