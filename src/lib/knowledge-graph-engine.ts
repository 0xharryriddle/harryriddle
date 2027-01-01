import type { KnowledgeTrackId } from '@/lib/knowledge-types'

export type GraphNodeKind = 'note' | 'tag' | 'system' | 'essay'

export interface GraphNoteInput {
  slug: string
  code: string
  title: string
  chapterId: string
  chapterNumber: string
  chapterTitle: string
  track: KnowledgeTrackId
  tags: string[]
  summary: string
  wordCount: number
  readingMinutes: number
  hasMath: boolean
  hasMermaid: boolean
  figures: string[]
  simIds: string[]
  outgoingSlugs: string[]
  backlinkSlugs: string[]
}

export interface GraphExtraNodeInput {
  id: string
  kind: 'system' | 'essay'
  title: string
  subtitle: string
  href: string
  linkedCodes: string[]
}

export interface GraphNode {
  id: string
  kind: GraphNodeKind
  label: string
  shortLabel: string
  radius: number
  x: number
  y: number
  vx: number
  vy: number
  fx: number | null
  fy: number | null
  degree: number
  inDegree: number
  outDegree: number
  track: KnowledgeTrackId | 'meta'
  anchorX: number
  anchorY: number
  note?: GraphNoteInput
  href?: string
  tagName?: string
  subtitle?: string
}

export interface GraphEdge {
  source: string
  target: string
  crossTrack: boolean
  kind: 'wikilink' | 'tag' | 'portfolio'
}

export interface GraphForceParams {
  clusterStrength: number
  repelStrength: number
  linkDistance: number
  centerStrength: number
}

export interface VaultGraphData {
  nodes: GraphNode[]
  edges: GraphEdge[]
  nodeById: Map<string, GraphNode>
  adjacency: Map<string, Set<string>>
  outgoingIds: Map<string, string[]>
  backlinkIds: Map<string, string[]>
}

export const DEFAULT_GRAPH_FORCES: GraphForceParams = {
  clusterStrength: 0.06,
  repelStrength: 560,
  linkDistance: 72,
  centerStrength: 0.008,
}

const SECTOR_RADIUS = 320
const RING_TRACKS: KnowledgeTrackId[] = [
  'math-quant',
  'hft-exchange',
  'distributed-ai',
  'fintech',
  'practice-interview',
]

function getTrackAnchor(track: KnowledgeTrackId | 'meta'): { x: number; y: number } {
  if (track === 'start-os' || track === 'meta') {
    return { x: 0, y: 0 }
  }
  const idx = RING_TRACKS.indexOf(track)
  if (idx === -1) return { x: 0, y: 0 }
  // Start at top-left-ish (-90 deg) for visual balance
  const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / RING_TRACKS.length
  return {
    x: Math.cos(angle) * SECTOR_RADIUS,
    y: Math.sin(angle) * SECTOR_RADIUS,
  }
}

function hashString(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function truncateLabel(text: string, maxLen: number): string {
  const clean = text.trim()
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`
}

function noteRadius(degree: number): number {
  return Math.min(13.5, 3.6 + 1.45 * Math.sqrt(Math.max(0, degree)))
}

export function countUniqueVaultLinks(
  notes: ReadonlyArray<Pick<GraphNoteInput, 'slug' | 'outgoingSlugs'>>,
): number {
  const slugSet = new Set(notes.map((n) => n.slug))
  const seen = new Set<string>()
  for (const note of notes) {
    for (const target of note.outgoingSlugs) {
      if (target === note.slug || !slugSet.has(target)) continue
      const key = note.slug < target ? `${note.slug}\0${target}` : `${target}\0${note.slug}`
      seen.add(key)
    }
  }
  return seen.size
}

export function buildVaultGraph(
  notes: ReadonlyArray<GraphNoteInput>,
  options: {
    includeTags?: boolean
    includePortfolio?: boolean
    portfolioNodes?: ReadonlyArray<GraphExtraNodeInput>
  } = {},
): VaultGraphData {
  const noteBySlug = new Map<string, GraphNoteInput>()
  const noteSlugsByCode = new Map<string, string[]>()
  for (const note of notes) {
    noteBySlug.set(note.slug, note)
    if (note.code) {
      const list = noteSlugsByCode.get(note.code)
      if (list) list.push(note.slug)
      else noteSlugsByCode.set(note.code, [note.slug])
    }
  }

  const nodeById = new Map<string, GraphNode>()
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []
  const seenEdges = new Set<string>()
  const adjacency = new Map<string, Set<string>>()
  const outgoingMap = new Map<string, Set<string>>()
  const backlinkMap = new Map<string, Set<string>>()

  const ensureAdj = (id: string) => {
    if (!adjacency.has(id)) adjacency.set(id, new Set())
    if (!outgoingMap.has(id)) outgoingMap.set(id, new Set())
    if (!backlinkMap.has(id)) backlinkMap.set(id, new Set())
  }

  const addEdge = (
    source: string,
    target: string,
    kind: GraphEdge['kind'],
    directed: boolean,
  ): void => {
    if (source === target) return
    const srcNode = nodeById.get(source)
    const dstNode = nodeById.get(target)
    if (!srcNode || !dstNode) return

    ensureAdj(source)
    ensureAdj(target)
    adjacency.get(source)?.add(target)
    adjacency.get(target)?.add(source)
    if (directed) {
      outgoingMap.get(source)?.add(target)
      backlinkMap.get(target)?.add(source)
    }

    const key = source < target ? `${source}\0${target}` : `${target}\0${source}`
    if (seenEdges.has(key)) return
    seenEdges.add(key)
    edges.push({
      source,
      target,
      crossTrack: srcNode.track !== dstNode.track,
      kind,
    })
  }

  // Track counters for golden-angle spiral seeding around each sector anchor
  const trackIndex = new Map<KnowledgeTrackId, number>()
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  const sortedNotes = [...notes].sort((a, b) => a.slug.localeCompare(b.slug))
  for (const note of sortedNotes) {
    const idx = trackIndex.get(note.track) ?? 0
    trackIndex.set(note.track, idx + 1)
    const anchor = getTrackAnchor(note.track)
    const h = hashString(note.slug)
    const jitterAngle = ((h & 0xff) / 255 - 0.5) * 0.25
    const jitterRad = (((h >> 8) & 0xff) / 255 - 0.5) * 14
    const baseRadius = note.track === 'start-os' ? 18 : 24
    const spiralR = Math.max(12, baseRadius + 22 * Math.sqrt(idx + 1) + jitterRad)
    const theta = idx * goldenAngle + jitterAngle
    const label = note.code ? `${note.code} · ${note.title}` : note.title
    const shortLabel = note.code
      ? `${note.code} · ${truncateLabel(note.title, 26)}`
      : truncateLabel(note.title, 26)

    const node: GraphNode = {
      id: note.slug,
      kind: 'note',
      label,
      shortLabel,
      radius: 4.5,
      x: anchor.x + Math.cos(theta) * spiralR,
      y: anchor.y + Math.sin(theta) * spiralR,
      vx: 0,
      vy: 0,
      fx: null,
      fy: null,
      degree: 0,
      inDegree: 0,
      outDegree: 0,
      track: note.track,
      anchorX: anchor.x,
      anchorY: anchor.y,
      note,
      href: `/knowledge/${note.slug}`,
    }
    nodes.push(node)
    nodeById.set(node.id, node)
    ensureAdj(node.id)
  }

  // Add wikilink edges using exact outgoing/backlink sets
  for (const note of sortedNotes) {
    for (const targetSlug of note.outgoingSlugs) {
      if (noteBySlug.has(targetSlug)) {
        addEdge(note.slug, targetSlug, 'wikilink', true)
      }
    }
  }

  // Optional #tags overlay (shared tags with >= 6 notes, capped at top 24)
  if (options.includeTags) {
    const tagBuckets = new Map<string, string[]>()
    for (const note of sortedNotes) {
      for (const rawTag of note.tags) {
        const tag = rawTag.trim().toLowerCase()
        if (!tag) continue
        const bucket = tagBuckets.get(tag)
        if (bucket) bucket.push(note.slug)
        else tagBuckets.set(tag, [note.slug])
      }
    }

    const topTags = Array.from(tagBuckets.entries())
      .filter(([, slugs]) => slugs.length >= 6)
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
      .slice(0, 24)

    for (const [tag, slugs] of topTags) {
      let sumX = 0
      let sumY = 0
      for (const s of slugs) {
        const n = nodeById.get(s)
        if (n) {
          sumX += n.x
          sumY += n.y
        }
      }
      const cx = slugs.length > 0 ? sumX / slugs.length : 0
      const cy = slugs.length > 0 ? sumY / slugs.length : 0
      const id = `tag:${tag}`
      const node: GraphNode = {
        id,
        kind: 'tag',
        label: `#${tag}`,
        shortLabel: `#${tag}`,
        radius: 5.2,
        x: cx + ((hashString(id) & 0xff) / 255 - 0.5) * 32,
        y: cy + (((hashString(id) >> 8) & 0xff) / 255 - 0.5) * 32,
        vx: 0,
        vy: 0,
        fx: null,
        fy: null,
        degree: 0,
        inDegree: 0,
        outDegree: 0,
        track: 'meta',
        anchorX: cx,
        anchorY: cy,
        tagName: tag,
        subtitle: `${slugs.length} tagged monographs`,
      }
      nodes.push(node)
      nodeById.set(node.id, node)
      ensureAdj(node.id)
      for (const slug of slugs) {
        addEdge(id, slug, 'tag', false)
      }
    }
  }

  // Optional portfolio Systems & Essays overlay
  if (options.includePortfolio && options.portfolioNodes) {
    for (const item of options.portfolioNodes) {
      const targetSlugs: string[] = []
      for (const code of item.linkedCodes) {
        const matches = noteSlugsByCode.get(code)
        if (matches && matches.length > 0) {
          for (const m of matches) {
            if (!targetSlugs.includes(m)) targetSlugs.push(m)
          }
        }
      }
      if (targetSlugs.length === 0) continue

      let sumX = 0
      let sumY = 0
      for (const s of targetSlugs) {
        const n = nodeById.get(s)
        if (n) {
          sumX += n.x
          sumY += n.y
        }
      }
      const cx = sumX / targetSlugs.length
      const cy = sumY / targetSlugs.length
      const h = hashString(item.id)
      const angle = ((h & 0xffff) / 65535) * Math.PI * 2
      const offset = 52
      const node: GraphNode = {
        id: item.id,
        kind: item.kind,
        label: item.title,
        shortLabel: truncateLabel(item.title, 28),
        radius: item.kind === 'system' ? 7.5 : 6.2,
        x: cx + Math.cos(angle) * offset,
        y: cy + Math.sin(angle) * offset,
        vx: 0,
        vy: 0,
        fx: null,
        fy: null,
        degree: 0,
        inDegree: 0,
        outDegree: 0,
        track: 'meta',
        anchorX: cx,
        anchorY: cy,
        href: item.href,
        subtitle: item.subtitle,
      }
      nodes.push(node)
      nodeById.set(node.id, node)
      ensureAdj(node.id)
      for (const slug of targetSlugs) {
        addEdge(item.id, slug, 'portfolio', true)
      }
    }
  }

  // Finalize degrees and radii
  const outgoingIds = new Map<string, string[]>()
  const backlinkIds = new Map<string, string[]>()
  for (const node of nodes) {
    const outArr = Array.from(outgoingMap.get(node.id) ?? []).sort()
    const inArr = Array.from(backlinkMap.get(node.id) ?? []).sort()
    const adjCount = adjacency.get(node.id)?.size ?? 0
    node.outDegree = outArr.length
    node.inDegree = inArr.length
    node.degree = adjCount
    if (node.kind === 'note') {
      node.radius = noteRadius(node.degree)
    }
    outgoingIds.set(node.id, outArr)
    backlinkIds.set(node.id, inArr)
  }

  return {
    nodes,
    edges,
    nodeById,
    adjacency,
    outgoingIds,
    backlinkIds,
  }
}

export interface ForceSimulation {
  step: () => number
  warmUp: (ticks?: number) => void
  reheat: (alphaValue?: number) => void
  setForces: (next: GraphForceParams) => void
  getEnergy: () => number
  getAlpha: () => number
}

export function createForceSimulation(
  nodes: GraphNode[],
  edges: GraphEdge[],
  initialForces: GraphForceParams,
): ForceSimulation {
  let forces = { ...initialForces }
  let alpha = 1.0
  let energy = 1.0
  const nodeById = new Map(nodes.map((n) => [n.id, n]))
  const resolvedEdges: Array<{
    a: GraphNode
    b: GraphNode
    crossTrack: boolean
    kind: GraphEdge['kind']
  }> = []
  for (const edge of edges) {
    const a = nodeById.get(edge.source)
    const b = nodeById.get(edge.target)
    if (a && b) {
      resolvedEdges.push({ a, b, crossTrack: edge.crossTrack, kind: edge.kind })
    }
  }

  function step(): number {
    const n = nodes.length
    if (n === 0) {
      energy = 0
      return 0
    }

    const damping = 0.84
    const alphaDecay = 0.985
    const maxVel = 18
    const repel = forces.repelStrength
    const linkDist = forces.linkDistance
    const clusterG = forces.clusterStrength
    const centerG = forces.centerStrength

    // 1. Soft-core pairwise repulsion + overlap collision push
    for (let i = 0; i < n; i++) {
      const a = nodes[i]
      for (let j = i + 1; j < n; j++) {
        const b = nodes[j]
        let dx = b.x - a.x
        let dy = b.y - a.y
        let distSq = dx * dx + dy * dy
        if (distSq < 0.01) {
          dx = ((i % 7) - 3) * 0.4 + 0.1
          dy = ((j % 5) - 2) * 0.4 + 0.1
          distSq = dx * dx + dy * dy
        }
        const softSq = Math.max(160, distSq)
        const dist = Math.sqrt(softSq)
        const forceMag = (repel * alpha) / softSq
        const ux = dx / dist
        const uy = dy / dist
        const fx = ux * forceMag
        const fy = uy * forceMag

        a.vx -= fx
        a.vy -= fy
        b.vx += fx
        b.vy += fy

        // Overlap collision separation
        const minSep = a.radius + b.radius + 7
        const rawDist = Math.sqrt(distSq)
        if (rawDist < minSep) {
          const push = (minSep - rawDist) * 0.28
          const cx = (dx / Math.max(0.01, rawDist)) * push
          const cy = (dy / Math.max(0.01, rawDist)) * push
          a.vx -= cx
          a.vy -= cy
          b.vx += cx
          b.vy += cy
        }
      }
    }

    // 2. Hooke spring attraction along edges
    for (let i = 0; i < resolvedEdges.length; i++) {
      const e = resolvedEdges[i]
      const dx = e.b.x - e.a.x
      const dy = e.b.y - e.a.y
      const dist = Math.sqrt(Math.max(1, dx * dx + dy * dy))
      const restLen =
        e.kind === 'tag'
          ? linkDist * 1.15
          : e.kind === 'portfolio'
            ? linkDist * 0.95
            : e.crossTrack
              ? linkDist * 1.75
              : linkDist
      const stiffness =
        e.kind === 'tag' ? 0.008 : e.kind === 'portfolio' ? 0.016 : e.crossTrack ? 0.0055 : 0.018
      const pull = (dist - restLen) * stiffness * alpha
      const fx = (dx / dist) * pull
      const fy = (dy / dist) * pull
      e.a.vx += fx
      e.a.vy += fy
      e.b.vx -= fx
      e.b.vy -= fy
    }

    // 3. Sector-anchor gravity & global centering + velocity integration
    let totalEnergy = 0
    for (let i = 0; i < n; i++) {
      const node = nodes[i]
      if (node.fx !== null && node.fy !== null) {
        node.x = node.fx
        node.y = node.fy
        node.vx = 0
        node.vy = 0
        continue
      }
      const anchorScale = node.track === 'meta' ? clusterG * 0.25 : clusterG
      node.vx += (node.anchorX - node.x) * anchorScale * alpha
      node.vy += (node.anchorY - node.y) * anchorScale * alpha
      node.vx += -node.x * centerG * alpha
      node.vy += -node.y * centerG * alpha

      node.vx *= damping
      node.vy *= damping

      const speed = Math.sqrt(node.vx * node.vx + node.vy * node.vy)
      if (speed > maxVel) {
        const s = maxVel / speed
        node.vx *= s
        node.vy *= s
      }

      if (Number.isFinite(node.vx) && Number.isFinite(node.vy)) {
        node.x += node.vx
        node.y += node.vy
        totalEnergy += node.vx * node.vx + node.vy * node.vy
      } else {
        node.vx = 0
        node.vy = 0
      }
    }

    alpha = Math.max(0.05, alpha * alphaDecay)
    energy = totalEnergy / n
    return energy
  }

  function warmUp(ticks = 140): void {
    alpha = 1.0
    for (let i = 0; i < ticks; i++) {
      const e = step()
      if (i > 45 && e < 0.015) break
    }
  }

  function reheat(alphaValue = 0.85): void {
    alpha = Math.max(alpha, Math.min(1.0, alphaValue))
    energy = Math.max(energy, 0.5)
  }

  function setForces(next: GraphForceParams): void {
    forces = { ...next }
    reheat(0.75)
  }

  return {
    step,
    warmUp,
    reheat,
    setForces,
    getEnergy: () => energy,
    getAlpha: () => alpha,
  }
}

export function computeLocalNeighborhood(
  focusId: string,
  adjacency: Map<string, Set<string>>,
  depth: 1 | 2,
): Map<string, number> {
  const hops = new Map<string, number>()
  if (!adjacency.has(focusId)) return hops
  hops.set(focusId, 0)
  const queue: Array<{ id: string; dist: number }> = [{ id: focusId, dist: 0 }]

  let head = 0
  while (head < queue.length) {
    const current = queue[head++]
    if (current.dist >= depth) continue
    const neighbors = adjacency.get(current.id)
    if (!neighbors) continue
    for (const nextId of Array.from(neighbors)) {
      if (!hops.has(nextId)) {
        hops.set(nextId, current.dist + 1)
        queue.push({ id: nextId, dist: current.dist + 1 })
      }
    }
  }
  return hops
}
