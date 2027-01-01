import type { MetadataRoute } from 'next'
import { getAllBlogPosts } from '@/app/blog/utils'
import { getTutorials } from '@/app/community/utils'
import knowledgeIndexData from '@/data/knowledge-index.json'
import { products } from '@/data/products'
import type { KnowledgeIndexData } from '@/lib/knowledge-types'

const knowledgeIndex = knowledgeIndexData as KnowledgeIndexData

export const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || 'https://0xharryriddle.dev').replace(
  /\/$/,
  '',
)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const today = new Date().toISOString().split('T')[0]

  const staticRoutes = [
    '',
    '/systems',
    '/academic',
    '/knowledge',
    '/knowledge/graph',
    '/knowledge/lab',
    '/knowledge/figures',
    '/garden',
    '/story',
    '/blog',
    '/projects',
    '/experience',
    '/about',
    '/community',
    '/resume',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: today,
  }))

  const posts = await getAllBlogPosts()
  const blogRoutes = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.publishedAt || today,
  }))

  const projectRoutes = products.map((product) => ({
    url: `${baseUrl}/projects/${product.slug}`,
    lastModified: today,
  }))

  const tutorialRoutes = getTutorials()
    .filter((tutorial) => tutorial.metadata.status === 'published')
    .map((tutorial) => ({
      url: `${baseUrl}/community/tutorials/${tutorial.slug}`,
      lastModified: tutorial.metadata.publishedAt || today,
    }))

  const knowledgeRoutes = knowledgeIndex.notes.map((note) => ({
    url: `${baseUrl}/knowledge/${note.slug}`,
    lastModified:
      note.updated && /^\d{4}-\d{2}-\d{2}/.test(note.updated) ? note.updated.slice(0, 10) : today,
  }))

  return [...staticRoutes, ...blogRoutes, ...projectRoutes, ...tutorialRoutes, ...knowledgeRoutes]
}
