export type StudioTab = 'home' | 'builder' | 'academic' | 'knowledge' | 'garden' | 'story'

export interface AtelierPostItem {
  slug: string
  title: string
  publishedAt: string
  summary: string
  readingTime: number
  tags: string[]
  kind?: 'bolt' | 'flower'
}

export interface DetailLink {
  label: string
  href: string
  external?: boolean
}

export interface DetailMetric {
  label: string
  value: string
}

export interface InDepthDetail {
  id: string
  kind: 'product' | 'paper' | 'honor'
  eyebrow: string
  title: string
  subtitle: string
  status: string
  body: string
  verificationNote?: string
  metrics?: DetailMetric[]
  tags?: string[]
  artwork?: string
  screenshot?: string
  figure?: string
  bibtex?: string
  links: DetailLink[]
  fullRoute?: string
}

export interface CanvasEdgeData {
  id: string
  fromNode: string
  toNode: string
  fromSide?: 'top' | 'right' | 'bottom' | 'left'
  toSide?: 'top' | 'right' | 'bottom' | 'left'
  label?: string
  color?: string
  fromEnd?: 'none' | 'arrow'
  toEnd?: 'none' | 'arrow'
}
