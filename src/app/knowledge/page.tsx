import type { Metadata } from 'next'
import { KnowledgeHub, type KnowledgeHubNote } from '@/components/knowledge/knowledge-hub'
import { getKnowledgeIndex } from '@/lib/knowledge'
import { countUniqueVaultLinks } from '@/lib/knowledge-graph-engine'

export const metadata: Metadata = {
  title: 'Knowledge Vault',
  description:
    'First-principles engineering and quant monographs across math, HFT & exchange systems, distributed AI, and fintech with deterministic SVG schematics and interactive simulations.',
  openGraph: {
    title: 'Knowledge Vault — Harry Learn Everything',
    description:
      'Searchable monographs, deterministic vector schematics, and offline interactive simulations.',
    url: '/knowledge',
  },
}

export default function KnowledgePage() {
  const index = getKnowledgeIndex()

  const notes: KnowledgeHubNote[] = index.notes.map((note) => ({
    slug: note.slug,
    code: note.code,
    title: note.title,
    chapterId: note.chapterId,
    chapterNumber: note.chapterNumber,
    chapterTitle: note.chapterTitle,
    track: note.track,
    tags: note.tags,
    summary: note.summary,
    readingMinutes: note.readingMinutes,
    simCount: note.simIds.length,
    figureCount: note.figures.length,
    backlinkCount: note.backlinkSlugs.length,
  }))

  const totalLinks = countUniqueVaultLinks(index.notes)

  return (
    <KnowledgeHub
      totalNotes={index.totalNotes}
      totalWords={index.totalWords}
      totalFigures={index.totalFigures}
      totalSimulations={index.totalSimulations}
      totalLinks={totalLinks}
      chapters={index.chapters}
      notes={notes}
    />
  )
}
