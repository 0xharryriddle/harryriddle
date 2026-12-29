import fs from 'node:fs'
import path from 'node:path'
import knowledgeIndexJson from '@/data/knowledge-index.json'
import type { KnowledgeIndexData, KnowledgeNoteMeta } from '@/lib/knowledge-types'

const knowledgeIndex = knowledgeIndexJson as KnowledgeIndexData
const noteBySlug = new Map<string, KnowledgeNoteMeta>()
const indexBySlug = new Map<string, number>()

knowledgeIndex.notes.forEach((note, idx) => {
  noteBySlug.set(note.slug, note)
  indexBySlug.set(note.slug, idx)
})

const CONTENT_ROOT = path.join(process.cwd(), 'content', 'knowledge')

export interface KnowledgeNoteDetail {
  meta: KnowledgeNoteMeta
  rawMarkdown: string
  prevMeta: KnowledgeNoteMeta | null
  nextMeta: KnowledgeNoteMeta | null
  siblings: KnowledgeNoteMeta[]
  backlinks: KnowledgeNoteMeta[]
  outgoing: KnowledgeNoteMeta[]
}

export function getKnowledgeIndex(): KnowledgeIndexData {
  return knowledgeIndex
}

export function getAllKnowledgeSlugs(): string[] {
  return knowledgeIndex.notes.map((note) => note.slug)
}

export function getNotesBySlugs(slugs: string[]): KnowledgeNoteMeta[] {
  const results: KnowledgeNoteMeta[] = []
  for (const slug of slugs) {
    const meta = noteBySlug.get(slug)
    if (meta) results.push(meta)
  }
  return results
}

export function getKnowledgeNoteBySlug(slug: string): KnowledgeNoteDetail | null {
  const meta = noteBySlug.get(slug)
  const idx = indexBySlug.get(slug)
  if (!meta || idx === undefined) return null

  const filePath = path.join(CONTENT_ROOT, meta.relativePath)
  const rawMarkdown = fs.readFileSync(filePath, 'utf8')

  const prevMeta = idx > 0 ? knowledgeIndex.notes[idx - 1] : null
  const nextMeta = idx < knowledgeIndex.notes.length - 1 ? knowledgeIndex.notes[idx + 1] : null
  const siblings = knowledgeIndex.notes.filter((note) => note.chapterId === meta.chapterId)
  const backlinks = getNotesBySlugs(meta.backlinkSlugs)
  const outgoing = getNotesBySlugs(meta.outgoingSlugs)

  return {
    meta,
    rawMarkdown,
    prevMeta,
    nextMeta,
    siblings,
    backlinks,
    outgoing,
  }
}
