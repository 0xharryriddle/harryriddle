import { ArrowLeft, ArrowRight, List } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { extractBlogToc, formatDate, getAllBlogPosts } from '@/app/blog/utils'
import { AgentReadBar } from '@/components/agent-read-bar'
import { CustomMDX } from '@/components/mdx'
import { ReaderNoteBox } from '@/components/reader-note-box'

const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || 'https://0xharryriddle.dev').replace(/\/$/, '')

function resolveImageUrl(image: string | undefined, title: string): string {
  if (!image) {
    return `${baseUrl}/og?title=${encodeURIComponent(title)}`
  }
  return image.startsWith('http') ? image : `${baseUrl}${image}`
}

export async function generateStaticParams() {
  const posts = await getAllBlogPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const posts = await getAllBlogPosts()
  const post = posts.find((entry) => entry.slug === params.slug)
  if (!post) return

  const { title, publishedAt: publishedTime, summary: description, image } = post
  const ogImage = resolveImageUrl(image, title)

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime,
      url: `${baseUrl}/blog/${post.slug}`,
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

export default async function Blog({ params }: { params: { slug: string } }) {
  const posts = await getAllBlogPosts()
  const currentIndex = posts.findIndex((entry) => entry.slug === params.slug)
  const post = currentIndex >= 0 ? posts[currentIndex] : null

  if (!post) {
    notFound()
  }

  const toc = extractBlogToc(post.content)
  const showToc = toc.length >= 2
  const outline = showToc ? (
    <nav aria-label="On this page">
      <ul className="text-sm leading-5 [overflow-wrap:anywhere]">
        {toc.map((item) => (
          <li key={item.id} className={item.level === 3 ? 'pl-4' : undefined}>
            <a
              href={`#${item.id}`}
              className="block py-2.5 text-[var(--ink-secondary)] hover:text-[var(--accent-cobalt)] lg:py-1.5"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  ) : null
  const newerPost = currentIndex > 0 ? posts[currentIndex - 1] : null
  const olderPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    description: post.summary,
    image: resolveImageUrl(post.image, post.title),
    url: `${baseUrl}/blog/${post.slug}`,
    author: {
      '@type': 'Person',
      name: 'Nguyen Thai Cong',
    },
  })

  return (
    <section
      className={`mx-auto px-5 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-10 ${
        showToc ? 'max-w-[1080px]' : 'max-w-3xl'
      }`}
    >
      <script
        type="application/ld+json"
        suppressHydrationWarning
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD structured data serialized with JSON.stringify
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <div className={showToc ? 'flex flex-col items-center lg:flex-row lg:items-start lg:gap-12' : ''}>
        <div className="w-full min-w-0 max-w-[44rem] flex-1 [overflow-wrap:anywhere]">
          <Link
            href="/blog"
            className="editorial-link inline-flex min-h-11 items-center gap-1.5 text-sm text-[var(--ink-secondary)]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Blogs</span>
          </Link>
          <header className="mt-4 border-b border-[var(--hairline)] pb-5 sm:mt-6">
            <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[13px] leading-5 tabular-nums text-[var(--ink-muted)]">
              <span>Nguyen Thai Cong</span>
              <span>{post.kind === 'flower' ? 'Reflection' : 'Chronicle'}</span>
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              <span>{post.readingTime} min read</span>
            </p>
            <h1 className="mt-3 font-serif text-[2.1rem] font-medium leading-[1.13] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[2.85rem]">
              {post.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--ink-secondary)] sm:text-lg sm:leading-8">
              {post.summary}
            </p>
            {post.tags.length > 0 && (
              <p className="mt-4 font-mono text-[13px] leading-6 text-[var(--ink-muted)]">
                {post.tags.join(' · ')}
              </p>
            )}
            <AgentReadBar
              title={post.title}
              rawUrl={`/api/raw/blog/${post.slug}`}
              canonicalPath={`/blog/${post.slug}`}
              kindLabel={post.kind === 'flower' ? 'Reflection' : 'Chronicle'}
            />
          </header>

          {outline ? (
            <details className="border-b border-[var(--hairline)] lg:hidden">
              <summary className="cursor-pointer py-3.5 text-sm font-medium text-[var(--ink-primary)]">
                <List className="ml-1 mr-2 inline h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
                On this page
              </summary>
              <div className="max-h-[50dvh] overflow-y-auto pb-3">{outline}</div>
            </details>
          ) : null}

          <article className="prose mt-8 max-w-none">
            <CustomMDX source={post.content} />
          </article>

          <footer className="mt-16 space-y-8 border-t border-[var(--hairline)] pt-8">
            <ReaderNoteBox slug={post.slug} title={post.title} pageType="blog" />

            {(newerPost || olderPost) && (
              <div className="grid gap-3 sm:grid-cols-2">
                {olderPost ? (
                  <Link
                    href={`/blog/${olderPost.slug}`}
                    className="press-target group rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <p className="font-mono text-[13px] text-[var(--ink-muted)]">← Older essay</p>
                    <p className="mt-1.5 font-serif text-lg font-medium leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-cobalt)]">
                      {olderPost.title}
                    </p>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}
                {newerPost ? (
                  <Link
                    href={`/blog/${newerPost.slug}`}
                    className="press-target group rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-4 text-left transition-colors hover:border-[var(--accent-primary)] sm:text-right"
                  >
                    <p className="font-mono text-[13px] text-[var(--ink-muted)]">Newer essay →</p>
                    <p className="mt-1.5 font-serif text-lg font-medium leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-cobalt)]">
                      {newerPost.title}
                    </p>
                  </Link>
                ) : null}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm [&>a]:min-h-11">
              <Link
                href="/blog"
                className="editorial-link inline-flex items-center gap-1.5 text-[var(--ink-secondary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>All blogs</span>
              </Link>
              <Link
                href="/knowledge"
                className="inline-flex items-center gap-1.5 text-[var(--accent-cobalt)] hover:underline"
              >
                <span>Explore Knowledge Vault</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </footer>
        </div>

        {outline ? (
          <aside className="sticky top-24 mt-3 hidden max-h-[calc(100dvh-8rem)] w-60 shrink-0 overflow-y-auto border-l border-[var(--hairline)] pl-4 pr-2 lg:block">
            <p className="mb-2 font-mono text-[13px] text-[var(--ink-muted)]">On this page</p>
            {outline}
          </aside>
        ) : null}
      </div>
    </section>
  )
}
