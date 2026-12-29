import { competitiveWork } from '@/data/competitiveWork'
import { education } from '@/data/education'
import { papers } from '@/data/papers'
import { products } from '@/data/products'
import type { InDepthDetail } from './types'

const HONOR_IDS = ['honor-santa', 'honor-halo', 'honor-viettel'] as const

export function buildDetailMap(): Record<string, InDepthDetail> {
  const map: Record<string, InDepthDetail> = {}

  for (const product of products) {
    const links = [{ label: 'Source', href: product.href, external: true }]
    if (product.secondaryHref) {
      links.push({
        label: product.secondaryLabel ?? 'Docs',
        href: product.secondaryHref,
        external: true,
      })
    }
    map[`sys-${product.slug}`] = {
      id: `sys-${product.slug}`,
      kind: 'product',
      eyebrow: `${product.code} · ${product.year}`,
      title: product.name,
      subtitle: product.tagline,
      status: product.status,
      body: product.summary,
      verificationNote: product.verificationNote,
      metrics: product.metrics,
      tags: product.stack,
      artwork: product.artwork,
      screenshot: product.screenshot,
      figure: product.figure,
      links,
      fullRoute: `/projects/${product.slug}`,
    }
  }

  for (const paper of papers) {
    const links: InDepthDetail['links'] = []
    if (paper.url) links.push({ label: 'Writeup', href: paper.url, external: true })
    if (paper.codeUrl) links.push({ label: 'Code', href: paper.codeUrl, external: true })
    if (paper.datasetUrl)
      links.push({ label: 'HF Dataset', href: paper.datasetUrl, external: true })
    if (paper.projectUrl) links.push({ label: 'Model', href: paper.projectUrl, external: true })
    if (paper.preprintUrl)
      links.push({ label: 'Preprint', href: paper.preprintUrl, external: true })

    map[`paper-${paper.id}`] = {
      id: `paper-${paper.id}`,
      kind: 'paper',
      eyebrow: `${paper.year} · ${paper.firstAuthor ? 'First author' : 'Co-author'}`,
      title: paper.title,
      subtitle: `${paper.authors.join(', ')} · ${paper.venue}`,
      status: paper.status,
      body: paper.abstract,
      verificationNote: paper.description,
      tags: paper.tags,
      figure: paper.figure,
      bibtex: paper.bibtex,
      links,
    }
  }

  competitiveWork.forEach((item, idx) => {
    const id = HONOR_IDS[idx] ?? `honor-${idx}`
    const links: InDepthDetail['links'] = []
    if (item.href) {
      links.push({
        label: item.href.includes('kaggle.com') ? 'Kaggle' : 'Writeup',
        href: item.href,
        external: true,
      })
    }
    map[id] = {
      id,
      kind: 'honor',
      eyebrow: `${item.year} · ${item.role}`,
      title: item.name,
      subtitle: item.result ?? item.role,
      status: item.metric ?? String(item.year),
      body: item.description,
      metrics: item.metric
        ? [
            { label: 'Recorded', value: item.metric },
            { label: 'Outcome', value: item.result ?? 'Verified' },
          ]
        : undefined,
      figure: item.figure,
      links,
    }
  })

  const uit = education[0]
  if (uit) {
    map['honor-uit'] = {
      id: 'honor-uit',
      kind: 'honor',
      eyebrow: `${uit.startDate.slice(0, 4)}–${uit.endDate ? uit.endDate.slice(0, 4) : 'Present'} · Education`,
      title: uit.degree,
      subtitle: uit.institution,
      status: 'Thesis: Browser-side Substrate light clients',
      body: uit.description,
      links: [{ label: 'UIT VNU-HCM', href: uit.url, external: true }],
      fullRoute: '/experience',
    }
  }

  return map
}

export function resolveDetailAlias(
  rawId: string,
  map: Record<string, InDepthDetail>,
): string | null {
  const key = rawId.trim().toLowerCase()
  if (!key) return null
  if (map[rawId]) return rawId
  if (map[key]) return key
  if (map[`sys-${key}`]) return `sys-${key}`
  if (map[`paper-${key}`]) return `paper-${key}`
  const legacyMap: Record<string, string> = {
    'pot-vietquant': 'sys-vietquant',
    'pot-treadquant': 'sys-tread-quant',
    'pot-latticebridge': 'sys-lattice-bridge',
    'owl-hermes': 'sys-hermes-pmxt',
    'bench-appimagectl': 'sys-appimagectl',
    'study-desk': 'paper-sage-2026',
    'trophy-santa': 'honor-santa',
    'trophy-halo': 'honor-halo',
    'trophy-viettel': 'honor-viettel',
    'trophy-uit': 'honor-uit',
  }
  const mapped = legacyMap[key]
  return mapped && map[mapped] ? mapped : null
}
