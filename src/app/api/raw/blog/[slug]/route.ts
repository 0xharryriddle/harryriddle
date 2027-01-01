import { getAllBlogPosts } from '@/app/blog/utils'
import { formatPlaybookAsMarkdown } from '@/data/promptPlaybook'

const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || 'https://0xharryriddle.dev').replace(/\/$/, '')
const PROMPT_VAULT_TAG_RE = /<PromptPlaybookVault\b[^>]*\/>/g
const PLAYGROUND_TAG_RE =
  /<(PassReliabilityPlayground|LookaheadTrapPlayground|QuorumCutoverLab)\b[^>]*\/>/g

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  const posts = await getAllBlogPosts()
  const post = posts.find((entry) => entry.slug === params.slug)

  if (!post) {
    return new Response('Post not found.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }

  const canonicalUrl = `${baseUrl}/blog/${post.slug}`
  const normalizedBody = post.content
    .replace(
      PROMPT_VAULT_TAG_RE,
      () =>
        `${formatPlaybookAsMarkdown()}\n\n> Interactive filter & copy view available in the web edition: ${canonicalUrl}`,
    )
    .replace(
      PLAYGROUND_TAG_RE,
      `> Interactive playground available in the web edition: ${canonicalUrl}`,
    )

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(post.title)}`,
    `publishedAt: ${JSON.stringify(post.publishedAt)}`,
    `kind: ${JSON.stringify(post.kind)}`,
    `summary: ${JSON.stringify(post.summary)}`,
    `tags: ${JSON.stringify(post.tags)}`,
    `url: ${JSON.stringify(canonicalUrl)}`,
    '---',
    '',
  ].join('\n')

  return new Response(`${frontmatter}\n${normalizedBody.trim()}\n`, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
