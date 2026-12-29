import type { Metadata } from 'next'
import { getAllBlogPosts } from '@/app/blog/utils'
import { AtelierStage } from '@/components/atelier/atelier-stage'

export const metadata: Metadata = {
  title: 'Story',
  description:
    'Maximize human potential — mastering and befriending AI as a new industrial revolution.',
}

export default async function StoryPage() {
  const posts = await getAllBlogPosts().catch(() => [])
  const atelierPosts = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
    summary: post.summary,
    readingTime: post.readingTime,
    tags: post.tags,
  }))
  return <AtelierStage tab="story" posts={atelierPosts} />
}
