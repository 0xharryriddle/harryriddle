import { getAllBlogPosts } from '@/app/blog/utils'
import { AtelierStage } from '@/components/atelier/atelier-stage'

export default async function Home() {
  const posts = await getAllBlogPosts().catch(() => [])
  const atelierPosts = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
    summary: post.summary,
    readingTime: post.readingTime,
    tags: post.tags,
  }))
  return <AtelierStage tab="home" posts={atelierPosts} />
}
