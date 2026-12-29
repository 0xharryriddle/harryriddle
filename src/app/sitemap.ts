import type { MetadataRoute } from 'next'
import { getAllBlogPosts } from '@/app/blog/utils'
import { getTutorials } from '@/app/community/utils'
import { products } from '@/data/products'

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

  return [...staticRoutes, ...blogRoutes, ...projectRoutes, ...tutorialRoutes]
}
