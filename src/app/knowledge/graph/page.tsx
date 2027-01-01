import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getAllBlogPosts } from '@/app/blog/utils'
import { KnowledgeGraph } from '@/components/knowledge/knowledge-graph'
import { products } from '@/data/products'
import { getKnowledgeIndex } from '@/lib/knowledge'
import {
  countUniqueVaultLinks,
  type GraphExtraNodeInput,
  type GraphNoteInput,
} from '@/lib/knowledge-graph-engine'

const { totalNotes, totalSimulations } = getKnowledgeIndex()

export const metadata: Metadata = {
  title: 'Knowledge Graph',
  description:
    'Interactive Obsidian-style force-directed map connecting all Knowledge Vault monographs, tags, shipped systems, and research essays.',
  openGraph: {
    title: 'Knowledge Graph — Knowledge Vault',
    description: `${totalNotes} connected monographs, backlink neighborhoods, local-graph isolation, and ${totalSimulations} paired simulations.`,
    url: '/knowledge/graph',
  },
}

const SYSTEM_NOTE_LINKS: Record<string, string[]> = {
  vietquant: ['270', '274', '211', '42', '119'],
  'tread-quant': ['260', '263', '264', '214', '274'],
  'lattice-bridge': ['201', '202', '241', '76'],
  'hermes-pmxt': ['275', '242', '118'],
  appimagectl: ['241', '242'],
  sage: ['220', '241', '74', '77'],
}

const ESSAY_NOTE_LINKS: Record<string, string[]> = {
  '2027-prompt-engineering-is-actually-good': ['240', '241', '242', '260'],
  '2026-a-year-of-building-verifiable-systems': ['200', '240', '260', '270'],
  'chronicle-post-training-tread-quant': ['260', '263', '264', '214'],
  'fifteen-ways-a-backtest-lies-vietquant': ['274', '211', '42', '119'],
  'proving-a-consensus-cutover-sage': ['220', '74', '77', '241'],
  'principles-that-kept-me-building': ['200', '240'],
  'integrate-light-client-polkadot': ['76', '171'],
  'light-client-polkadot': ['76', '171'],
  'hello-world': ['200', '00'],
}

function GraphFallback() {
  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[var(--bg-canvas)]">
      <div className="flex h-14 shrink-0 items-center border-b border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs text-[var(--ink-muted)]">
        Loading Knowledge Graph
      </div>
      <div className="flex flex-1 items-center justify-center font-mono text-xs text-[var(--ink-muted)]">
        Arranging {totalNotes} monographs and backlinks…
      </div>
    </div>
  )
}

export default async function KnowledgeGraphPage() {
  const index = getKnowledgeIndex()
  const posts = await getAllBlogPosts()

  const notes: GraphNoteInput[] = index.notes.map((n) => ({
    slug: n.slug,
    code: n.code,
    title: n.title,
    chapterId: n.chapterId,
    chapterNumber: n.chapterNumber,
    chapterTitle: n.chapterTitle,
    track: n.track,
    tags: n.tags,
    summary: n.summary,
    wordCount: n.wordCount,
    readingMinutes: n.readingMinutes,
    hasMath: n.hasMath,
    hasMermaid: n.hasMermaid,
    figures: n.figures,
    simIds: n.simIds,
    outgoingSlugs: n.outgoingSlugs,
    backlinkSlugs: n.backlinkSlugs,
  }))

  const totalLinks = countUniqueVaultLinks(notes)

  const portfolioNodes: GraphExtraNodeInput[] = [
    ...products.map((product) => ({
      id: `sys:${product.slug}`,
      kind: 'system' as const,
      title: product.name,
      subtitle: product.tagline,
      href: `/projects/${product.slug}`,
      linkedCodes: SYSTEM_NOTE_LINKS[product.slug] ?? ['200'],
    })),
    ...posts.map((post) => ({
      id: `essay:${post.slug}`,
      kind: 'essay' as const,
      title: post.title,
      subtitle: post.summary || 'Blog essay',
      href: `/blog/${post.slug}`,
      linkedCodes: ESSAY_NOTE_LINKS[post.slug] ?? ['200'],
    })),
  ]

  return (
    <Suspense fallback={<GraphFallback />}>
      <KnowledgeGraph
        totalNotes={index.totalNotes}
        totalWords={index.totalWords}
        totalFigures={index.totalFigures}
        totalSimulations={index.totalSimulations}
        totalLinks={totalLinks}
        chapters={index.chapters}
        notes={notes}
        portfolioNodes={portfolioNodes}
      />
    </Suspense>
  )
}
