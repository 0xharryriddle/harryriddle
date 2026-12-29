export type KnowledgeTrackId =
  | 'start-os'
  | 'math-quant'
  | 'hft-exchange'
  | 'distributed-ai'
  | 'fintech'
  | 'practice-interview'

export interface KnowledgeChapter {
  id: string
  folder: string
  number: string
  title: string
  track: KnowledgeTrackId
  noteCount: number
}

export interface KnowledgeNoteMeta {
  slug: string
  code: string
  title: string
  fileTitle: string
  chapterId: string
  chapterNumber: string
  chapterTitle: string
  track: KnowledgeTrackId
  levels: string[]
  tags: string[]
  summary: string
  wordCount: number
  readingMinutes: number
  updated?: string
  hasMath: boolean
  hasMermaid: boolean
  figures: string[]
  simIds: string[]
  outgoingSlugs: string[]
  backlinkSlugs: string[]
  relativePath: string
}

export interface KnowledgeIndexData {
  generatedAt: string
  totalNotes: number
  totalWords: number
  totalFigures: number
  totalSimulations: number
  chapters: KnowledgeChapter[]
  notes: KnowledgeNoteMeta[]
}

export interface KnowledgeTocItem {
  id: string
  text: string
  level: 2 | 3
}

export const KNOWLEDGE_TRACKS: Array<{
  id: KnowledgeTrackId
  label: string
  description: string
}> = [
  {
    id: 'start-os',
    label: 'Start & OS',
    description: 'Master map, 5-layer learning OS, error log, and L0–L4 roadmaps',
  },
  {
    id: 'math-quant',
    label: 'Math & Quant',
    description: 'Core math foundations, probability, stochastic calculus, and quant/RL algorithms',
  },
  {
    id: 'hft-exchange',
    label: 'HFT & Exchange',
    description: 'Low-latency systems, kernel bypass, FPGA, matching engines, and venue design',
  },
  {
    id: 'distributed-ai',
    label: 'Distributed & AI',
    description:
      'Consensus, storage, OLAP/vector engines, GPU roofline, inference, and verification',
  },
  {
    id: 'fintech',
    label: 'Fintech',
    description: 'Double-entry ledgers, payment rails, risk, banking, and business economics',
  },
  {
    id: 'practice-interview',
    label: 'Practice & Prep',
    description: 'Problem-only exercises, project briefs, interview banks, and verified sources',
  },
]
