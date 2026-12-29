import type { Metadata } from 'next'
import { getAllBlogPosts } from '@/app/blog/utils'
import { AtelierStage } from '@/components/atelier/atelier-stage'

export const metadata: Metadata = {
  title: 'Academic & Research',
  description:
    'Nguyen Thai Cong — Research manuscripts, Wall of Honors, and formal protocol engineering.',
}

export default async function AcademicPage() {
  const posts = await getAllBlogPosts().catch(() => [])
  const atelierPosts = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
    summary: post.summary,
    readingTime: post.readingTime,
    tags: post.tags,
  }))
  return <AtelierStage tab="academic" posts={atelierPosts} />
}
