import fs from 'node:fs'
import path from 'node:path'
import { normalizeNotionMarkdown } from '@/lib/blog-normalize'
import { getBlogPostsFromNotion } from '@/lib/notion'

export { formatDate } from '@/lib/utils'

type Metadata = {
  title: string
  publishedAt: string
  summary: string
  image?: string
  tags?: string[]
}

export interface UnifiedBlogPost {
  slug: string
  title: string
  publishedAt: string
  summary: string
  tags: string[]
  image?: string
  content: string
  readingTime: number
  source: 'local' | 'notion'
}

export function estimateReadingTime(content: string): number {
  const plainText = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|-]/g, ' ')
    .trim()

  if (!plainText) return 1

  const words = plainText.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function parseFrontmatter(fileContent: string) {
  const frontmatterRegex = /^---\s*([\s\S]*?)\s*---/
  const match = frontmatterRegex.exec(fileContent)
  const frontMatterBlock = match?.[1] ?? ''
  const content = match ? fileContent.replace(frontmatterRegex, '').trim() : fileContent.trim()
  const frontMatterLines = frontMatterBlock.trim().split('\n').filter(Boolean)
  const metadata: Partial<Metadata> = {}

  for (const line of frontMatterLines) {
    const colonIndex = line.indexOf(': ')
    if (colonIndex === -1) continue

    const key = line.slice(0, colonIndex).trim() as keyof Metadata
    let value = line.slice(colonIndex + 2).trim()
    value = value.replace(/^['"](.*)['"]$/, '$1')

    if (key === 'tags') {
      const tagString = value.replace(/^\[|\]$/g, '')
      metadata.tags = tagString
        .split(',')
        .map((t) => t.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean)
    } else if (key === 'title' || key === 'publishedAt' || key === 'summary' || key === 'image') {
      metadata[key] = value
    }
  }

  return {
    metadata: {
      title: metadata.title ?? 'Untitled',
      publishedAt: metadata.publishedAt ?? '',
      summary: metadata.summary ?? '',
      image: metadata.image,
      tags: metadata.tags ?? [],
    } as Metadata,
    content,
  }
}

function getMDXFiles(dir: string) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((file) => path.extname(file) === '.mdx')
}

function readMDXFile(filePath: string) {
  const rawContent = fs.readFileSync(filePath, 'utf-8')
  return parseFrontmatter(rawContent)
}

function getMDXData(dir: string) {
  const mdxFiles = getMDXFiles(dir)
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file))
    const slug = path.basename(file, path.extname(file))

    return {
      metadata,
      slug,
      content,
    }
  })
}

export function getBlogPosts() {
  return getMDXData(path.join(process.cwd(), 'src', 'app', 'blog', 'posts'))
}

export async function getAllBlogPosts(): Promise<UnifiedBlogPost[]> {
  const localPosts = getBlogPosts().map<UnifiedBlogPost>((post) => ({
    slug: post.slug,
    title: post.metadata.title,
    publishedAt: post.metadata.publishedAt,
    summary: post.metadata.summary,
    tags: post.metadata.tags ?? [],
    image: post.metadata.image,
    content: post.content,
    readingTime: estimateReadingTime(post.content),
    source: 'local',
  }))

  const localSlugs = new Set(localPosts.map((post) => post.slug))
  const notionPosts = await getBlogPostsFromNotion().catch(() => [])

  const mergedNotionPosts: UnifiedBlogPost[] = notionPosts
    .filter((post) => Boolean(post.slug) && Boolean(post.title) && !localSlugs.has(post.slug))
    .map((post) => {
      const normalizedContent = normalizeNotionMarkdown(post.content)
      return {
        slug: post.slug,
        title: post.title,
        publishedAt: post.publishedAt,
        summary: post.summary,
        tags: post.tags ?? [],
        image: post.image,
        content: normalizedContent,
        readingTime: estimateReadingTime(normalizedContent),
        source: 'notion',
      }
    })

  return [...localPosts, ...mergedNotionPosts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  )
}
