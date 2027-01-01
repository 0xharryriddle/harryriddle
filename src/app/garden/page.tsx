import type { Metadata } from 'next'
import { getAllBlogPosts } from '@/app/blog/utils'
import { GardenStage } from '@/components/garden/garden-stage'

export const metadata: Metadata = {
  title: 'Garden',
  description:
    'A calm blank-paper pixel garden where moss-grown robots, quant blooms, BTC/ETH/SOL coins, drifting banknotes, and research notes live together.',
}

export default async function GardenPage() {
  const posts = await getAllBlogPosts().catch(() => [])
  const gardenPosts = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
    summary: post.summary,
    readingTime: post.readingTime,
    tags: post.tags,
    kind: post.kind,
  }))
  return <GardenStage posts={gardenPosts} />
}
