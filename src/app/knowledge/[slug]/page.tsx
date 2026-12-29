import 'katex/dist/katex.min.css'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { KnowledgeArticle } from '@/components/knowledge/knowledge-article'
import { getAllKnowledgeSlugs, getKnowledgeNoteBySlug } from '@/lib/knowledge'
import { renderKnowledgeMarkdown } from '@/lib/knowledge-markdown'

interface KnowledgeNotePageProps {
  params: {
    slug: string
  }
}

export function generateStaticParams() {
  return getAllKnowledgeSlugs().map((slug) => ({ slug }))
}

export function generateMetadata({ params }: KnowledgeNotePageProps): Metadata {
  const record = getKnowledgeNoteBySlug(params.slug)
  if (!record) {
    return { title: 'Note not found' }
  }
  const { meta } = record
  const titlePrefix = meta.code ? `${meta.code} — ` : ''
  return {
    title: `${titlePrefix}${meta.title}`,
    description: meta.summary || `${meta.chapterTitle} monograph in the Knowledge Vault.`,
    openGraph: {
      title: `${titlePrefix}${meta.title} | Knowledge Vault`,
      description: meta.summary || `${meta.chapterTitle} monograph in the Knowledge Vault.`,
      url: `/knowledge/${meta.slug}`,
      type: 'article',
    },
  }
}

export default async function KnowledgeNotePage({ params }: KnowledgeNotePageProps) {
  const record = getKnowledgeNoteBySlug(params.slug)
  if (!record) {
    notFound()
  }

  const { html, toc } = await renderKnowledgeMarkdown(record.rawMarkdown, {
    currentTitle: record.meta.title,
  })

  return (
    <KnowledgeArticle
      meta={record.meta}
      html={html}
      toc={toc}
      prevMeta={record.prevMeta}
      nextMeta={record.nextMeta}
      siblings={record.siblings}
      backlinks={record.backlinks}
    />
  )
}
