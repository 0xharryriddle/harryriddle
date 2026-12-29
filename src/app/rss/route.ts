import { getAllBlogPosts } from '@/app/blog/utils'

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://0xharryriddle.dev'

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  const allBlogs = await getAllBlogPosts()

  const itemsXml = allBlogs
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .map(
      (post) => `<item>
  <title>${escapeXml(post.title)}</title>
  <link>${escapeXml(`${baseUrl}/blog/${post.slug}`)}</link>
  <guid>${escapeXml(`${baseUrl}/blog/${post.slug}`)}</guid>
  <description>${escapeXml(post.summary || '')}</description>
  <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
</item>`,
    )
    .join('\n')

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>Nguyen Thai Cong · 0xharryriddle</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Technical writing and research notes on AI agents, quantitative systems, Polkadot light clients, and protocol verification.</description>
    ${itemsXml}
  </channel>
</rss>`

  return new Response(rssFeed, {
    headers: {
      'Content-Type': 'text/xml; charset=utf-8',
    },
  })
}
