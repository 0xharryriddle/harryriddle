import type { Metadata } from 'next'
import { getAllBlogPosts } from '@/app/blog/utils'
import { AtelierStage } from '@/components/atelier/atelier-stage'

export const metadata: Metadata = {
  title: 'Systems & Builder Constellation',
  description:
    'Interactive spatial constellation of shipped quantitative, agentic AI, and formally verified systems by Nguyen Thai Cong.',
}

export default async function SystemsCanvasPage() {
  const posts = await getAllBlogPosts().catch(() => [])
  const atelierPosts = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
    summary: post.summary,
    readingTime: post.readingTime,
    tags: post.tags,
  }))
  return <AtelierStage tab="builder" posts={atelierPosts} />
}
