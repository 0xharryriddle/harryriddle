import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate, getAllBlogPosts } from '@/app/blog/utils'
import { CustomMDX } from '@/components/mdx'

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
  const post = posts.find((entry) => entry.slug === params.slug)

  if (!post) {
    notFound()
  }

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
    <section className="mx-auto max-w-3xl px-6 pb-12 pt-10 sm:pt-16 lg:px-10">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD structured data serialized with JSON.stringify
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <Link href="/blog" className="editorial-link text-sm">
        ← Blogs
      </Link>

      <header className="mb-14 mt-12 border-b border-[var(--hairline)] pb-10 sm:mb-16 sm:mt-16 sm:pb-12">
        <h1 className="title font-editorial max-w-[20ch] text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--ink-secondary)]">
          {post.summary}
        </p>
        <div className="mt-7 flex flex-col gap-3 font-mono text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
            <time>{formatDate(post.publishedAt)}</time>
            <span aria-hidden="true">·</span>
            <span>{post.readingTime} min read</span>
          </div>
          {post.tags.length > 0 && (
            <p className="leading-6 sm:text-right">{post.tags.join(' · ')}</p>
          )}
        </div>
      </header>

      <article className="prose max-w-[44rem]">
        <CustomMDX source={post.content} />
      </article>

      <footer className="mt-20 border-t border-[var(--hairline)] pt-8">
        <Link href="/blog" className="editorial-link text-sm">
          ← All blogs
        </Link>
      </footer>
    </section>
  )
}
