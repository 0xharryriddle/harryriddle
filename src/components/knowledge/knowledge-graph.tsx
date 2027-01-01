'use client'

import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  Focus,
  Layers,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Sunset,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '@/components/theme-provider'
import {
  buildVaultGraph,
  computeLocalNeighborhood,
  createForceSimulation,
  DEFAULT_GRAPH_FORCES,
  type ForceSimulation,
  type GraphExtraNodeInput,
  type GraphForceParams,
  type GraphNode,
  type GraphNoteInput,
  type VaultGraphData,
} from '@/lib/knowledge-graph-engine'
import {
  KNOWLEDGE_TRACKS,
  type KnowledgeChapter,
  type KnowledgeTrackId,
} from '@/lib/knowledge-types'

export interface KnowledgeGraphProps {
  totalNotes: number
  totalWords: number
  totalFigures: number
  totalSimulations: number
  totalLinks: number
  chapters: KnowledgeChapter[]
  notes: GraphNoteInput[]
  portfolioNodes: GraphExtraNodeInput[]
}

type LabelMode = 'auto' | 'hubs' | 'all'
type GraphMode = 'global' | 'local'

interface LightingPalette {
  canvas: string
  dot: string
  labelBg: string
  labelBorder: string
  labelText: string
  edge: string
  crossEdge: string
  tagEdge: string
  portfolioEdge: string
  outHighlight: string
  inHighlight: string
  ring: string
  tracks: Record<KnowledgeTrackId | 'meta', string>
  tagColor: string
  systemColor: string
  essayColor: string
}

const PALETTES: Record<'morning' | 'golden' | 'night', LightingPalette> = {
  morning: {
    canvas: '#f7f5ef',
    dot: 'rgba(11, 18, 30, 0.075)',
    labelBg: 'rgba(253, 252, 249, 0.94)',
    labelBorder: 'rgba(11, 18, 30, 0.16)',
    labelText: '#0b121e',
    edge: '#2d3b4f',
    crossEdge: '#475569',
    tagEdge: '#7c8aa0',
    portfolioEdge: '#b84b1e',
    outHighlight: '#c04f1f',
    inHighlight: '#145596',
    ring: '#0b121e',
    tracks: {
      'start-os': '#9a6b19',
      'math-quant': '#0072b2',
      'hft-exchange': '#c24e1e',
      'distributed-ai': '#008c68',
      fintech: '#7c4d9b',
      'practice-interview': '#566575',
      meta: '#64748b',
    },
    tagColor: '#6b7280',
    systemColor: '#a63a17',
    essayColor: '#123d73',
  },
  golden: {
    canvas: '#f7efe2',
    dot: 'rgba(28, 24, 20, 0.08)',
    labelBg: 'rgba(252, 248, 239, 0.95)',
    labelBorder: 'rgba(28, 24, 20, 0.16)',
    labelText: '#1c1814',
    edge: '#473c30',
    crossEdge: '#6b5c4b',
    tagEdge: '#857766',
    portfolioEdge: '#a8431b',
    outHighlight: '#b84718',
    inHighlight: '#18548a',
    ring: '#1c1814',
    tracks: {
      'start-os': '#9a6614',
      'math-quant': '#0c679c',
      'hft-exchange': '#b0451c',
      'distributed-ai': '#0d8261',
      fintech: '#76468f',
      'practice-interview': '#5c5347',
      meta: '#73675a',
    },
    tagColor: '#756859',
    systemColor: '#9c3412',
    essayColor: '#164d82',
  },
  night: {
    canvas: '#0b1018',
    dot: 'rgba(239, 236, 228, 0.08)',
    labelBg: 'rgba(17, 25, 38, 0.94)',
    labelBorder: 'rgba(239, 236, 228, 0.2)',
    labelText: '#efece4',
    edge: '#7b92b2',
    crossEdge: '#5b708e',
    tagEdge: '#64748b',
    portfolioEdge: '#d4af6a',
    outHighlight: '#e89c5a',
    inHighlight: '#72b8f5',
    ring: '#efece4',
    tracks: {
      'start-os': '#d8b46e',
      'math-quant': '#5eb5ed',
      'hft-exchange': '#e67e55',
      'distributed-ai': '#4ec8a0',
      fintech: '#c299db',
      'practice-interview': '#98a6b8',
      meta: '#8ea0b5',
    },
    tagColor: '#8d9bae',
    systemColor: '#e69f5c',
    essayColor: '#84b6e8',
  },
}

const ALL_TRACK_IDS: KnowledgeTrackId[] = KNOWLEDGE_TRACKS.map((t) => t.id)

function nodeFillColor(node: GraphNode, pal: LightingPalette): string {
  if (node.kind === 'tag') return pal.tagColor
  if (node.kind === 'system') return pal.systemColor
  if (node.kind === 'essay') return pal.essayColor
  return pal.tracks[node.track]
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function drawArrowhead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  size: number,
): void {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x - size * Math.cos(angle - Math.PI / 6.5), y - size * Math.sin(angle - Math.PI / 6.5))
  ctx.lineTo(x - size * Math.cos(angle + Math.PI / 6.5), y - size * Math.sin(angle + Math.PI / 6.5))
  ctx.closePath()
  ctx.fill()
}

function buildTrackLabelMap(): Map<string, string> {
  const map = new Map<string, string>()
  for (const t of KNOWLEDGE_TRACKS) map.set(t.id, t.label)
  return map
}

const TRACK_LABELS = buildTrackLabelMap()

export function KnowledgeGraph({
  totalNotes,
  totalWords,
  totalFigures,
  totalSimulations,
  totalLinks,
  chapters,
  notes,
  portfolioNodes,
}: KnowledgeGraphProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { lighting, cycleLighting } = useTheme()

  const initialFocus = searchParams.get('focus')
  const initialModeParam = searchParams.get('mode')
  const initialTrackParam = searchParams.get('track') as KnowledgeTrackId | null

  const validInitialTrack =
    initialTrackParam && ALL_TRACK_IDS.includes(initialTrackParam) ? initialTrackParam : null

  const [graphMode, setGraphMode] = useState<GraphMode>(
    initialModeParam === 'local' && initialFocus ? 'local' : 'global',
  )
  const [localDepth, setLocalDepth] = useState<1 | 2>(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTracks, setActiveTracks] = useState<Set<KnowledgeTrackId>>(() =>
    validInitialTrack ? new Set([validInitialTrack]) : new Set(ALL_TRACK_IDS),
  )
  const [selectedChapter, setSelectedChapter] = useState<string>('all')
  const [onlySim, setOnlySim] = useState(false)
  const [onlyFigure, setOnlyFigure] = useState(false)
  const [onlyHubs, setOnlyHubs] = useState(false)
  const [includeTags, setIncludeTags] = useState(false)
  const [includePortfolio, setIncludePortfolio] = useState(false)
  const [showArrows, setShowArrows] = useState(false)
  const [labelMode, setLabelMode] = useState<LabelMode>('auto')
  const [linkOpacity, setLinkOpacity] = useState(0.32)
  const [nodeScale, setNodeScale] = useState(1.0)
  const [forces, setForces] = useState<GraphForceParams>(DEFAULT_GRAPH_FORCES)
  const [isPaused, setIsPaused] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(initialFocus)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [controlsOpen, setControlsOpen] = useState(false)
  const [layoutVersion, setLayoutVersion] = useState(0)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const reducedMotionRef = useRef(false)
  const cameraRef = useRef({ x: 0, y: 0, zoom: 0.92 })
  const targetCameraRef = useRef<{ x: number; y: number; zoom: number } | null>(null)
  const simRef = useRef<ForceSimulation | null>(null)
  const forcesRef = useRef<GraphForceParams>(forces)
  forcesRef.current = forces
  const rafRef = useRef<number | null>(null)
  const sizeRef = useRef({ w: 800, h: 600, dpr: 1 })
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null)
  const dragRef = useRef<{
    pointerId: number
    nodeId: string | null
    startX: number
    startY: number
    lastX: number
    lastY: number
    moved: boolean
  } | null>(null)

  // Open left controls by default on desktop viewports only
  useEffect(() => {
    if (window.innerWidth >= 1024) {
      setControlsOpen(true)
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = mq.matches
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Build graph structure deterministically whenever overlays or manual re-scatter change
  const graph: VaultGraphData = useMemo(() => {
    void layoutVersion
    return buildVaultGraph(notes, {
      includeTags,
      includePortfolio,
      portfolioNodes,
    })
  }, [notes, includeTags, includePortfolio, portfolioNodes, layoutVersion])

  // Sync valid initial focus if query param changes after load
  useEffect(() => {
    if (!initialFocus) return
    if (graph.nodeById.has(initialFocus)) {
      setSelectedId(initialFocus)
      if (initialModeParam === 'local') setGraphMode('local')
    }
  }, [initialFocus, initialModeParam, graph.nodeById])

  // Warm-start force simulation whenever graph changes
  useEffect(() => {
    const sim = createForceSimulation(graph.nodes, graph.edges, forcesRef.current)
    sim.warmUp(140)
    simRef.current = sim
    // Ensure physics settles immediately for reduced motion
    if (reducedMotionRef.current) {
      sim.warmUp(80)
    }
  }, [graph])

  // Update force params live without recreating nodes
  useEffect(() => {
    simRef.current?.setForces(forces)
  }, [forces])

  // Compute visible node IDs + search match set + track counts
  const { visibleSet, visibleNodes, visibleEdges, searchMatchSet, trackCounts, localHops } =
    useMemo(() => {
      const q = searchQuery.trim().toLowerCase()
      const matches = new Set<string>()
      const tCounts = new Map<KnowledgeTrackId, number>()
      for (const tid of ALL_TRACK_IDS) tCounts.set(tid, 0)

      let hops: Map<string, number> | null = null
      if (graphMode === 'local' && selectedId && graph.adjacency.has(selectedId)) {
        hops = computeLocalNeighborhood(selectedId, graph.adjacency, localDepth)
      }

      const vSet = new Set<string>()
      for (const node of graph.nodes) {
        if (node.kind === 'note' && node.note) {
          tCounts.set(node.note.track, (tCounts.get(node.note.track) ?? 0) + 1)
        }

        if (hops) {
          if (!hops.has(node.id)) continue
        } else if (node.kind === 'note' && node.note) {
          if (!activeTracks.has(node.note.track)) continue
          if (selectedChapter !== 'all' && node.note.chapterId !== selectedChapter) continue
          if (onlySim && node.note.simIds.length === 0) continue
          if (onlyFigure && node.note.figures.length === 0) continue
          if (onlyHubs && node.degree < 12) continue
        }

        vSet.add(node.id)

        if (q) {
          const hay =
            node.kind === 'note' && node.note
              ? [
                  node.note.code,
                  node.note.title,
                  node.note.chapterTitle,
                  node.note.summary,
                  ...node.note.tags,
                ]
                  .join(' ')
                  .toLowerCase()
              : [node.label, node.subtitle ?? '', node.tagName ?? ''].join(' ').toLowerCase()
          if (hay.includes(q)) {
            matches.add(node.id)
          }
        }
      }

      // Drop orphan overlay nodes when all their neighbors are filtered out
      if (!hops && (includeTags || includePortfolio)) {
        for (const node of graph.nodes) {
          if (node.kind === 'note') continue
          const adj = graph.adjacency.get(node.id)
          let hasVisibleNeighbor = false
          if (adj) {
            for (const nid of Array.from(adj)) {
              if (vSet.has(nid)) {
                hasVisibleNeighbor = true
                break
              }
            }
          }
          if (!hasVisibleNeighbor) vSet.delete(node.id)
        }
      }

      const vNodes = graph.nodes.filter((n) => vSet.has(n.id))
      const vEdges = graph.edges.filter((e) => vSet.has(e.source) && vSet.has(e.target))

      return {
        visibleSet: vSet,
        visibleNodes: vNodes,
        visibleEdges: vEdges,
        searchMatchSet: matches,
        trackCounts: tCounts,
        localHops: hops,
      }
    }, [
      graph,
      graphMode,
      localDepth,
      selectedId,
      activeTracks,
      selectedChapter,
      onlySim,
      onlyFigure,
      onlyHubs,
      includeTags,
      includePortfolio,
      searchQuery,
    ])

  // Latest render refs to keep requestAnimationFrame lean & closure-safe
  const stateRef = useRef({
    lighting,
    visibleSet,
    visibleNodes,
    visibleEdges,
    searchQuery,
    searchMatchSet,
    selectedId,
    hoveredId,
    showArrows,
    labelMode,
    linkOpacity,
    nodeScale,
    isPaused,
    localHops,
    graph,
  })
  stateRef.current = {
    lighting,
    visibleSet,
    visibleNodes,
    visibleEdges,
    searchQuery,
    searchMatchSet,
    selectedId,
    hoveredId,
    showArrows,
    labelMode,
    linkOpacity,
    nodeScale,
    isPaused,
    localHops,
    graph,
  }

  const fitCamera = useCallback((subset?: GraphNode[], instant = false) => {
    const targetNodes = subset ?? stateRef.current.visibleNodes
    const { w, h } = sizeRef.current
    if (targetNodes.length === 0 || w < 10 || h < 10) return
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const n of targetNodes) {
      if (n.x - n.radius < minX) minX = n.x - n.radius
      if (n.x + n.radius > maxX) maxX = n.x + n.radius
      if (n.y - n.radius < minY) minY = n.y - n.radius
      if (n.y + n.radius > maxY) maxY = n.y + n.radius
    }
    const pad = 76
    const spanX = Math.max(80, maxX - minX)
    const spanY = Math.max(80, maxY - minY)
    const zoom = Math.max(
      0.26,
      Math.min(2.6, Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY)),
    )
    const next = { x: (minX + maxX) / 2, y: (minY + maxY) / 2, zoom }
    if (instant || reducedMotionRef.current) {
      cameraRef.current = next
      targetCameraRef.current = null
    } else {
      targetCameraRef.current = next
    }
  }, [])

  const focusCameraOnNode = useCallback((nodeId: string, zoomFloor = 1.35) => {
    const node = stateRef.current.graph.nodeById.get(nodeId)
    if (!node) return
    const nextZoom = Math.max(cameraRef.current.zoom, zoomFloor)
    const next = { x: node.x, y: node.y, zoom: Math.min(3.5, nextZoom) }
    if (reducedMotionRef.current) {
      cameraRef.current = next
      targetCameraRef.current = null
    } else {
      targetCameraRef.current = next
    }
  }, [])

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const s = stateRef.current
    const pal = PALETTES[s.lighting]
    const { w, h, dpr } = sizeRef.current
    const cam = cameraRef.current

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = pal.canvas
    ctx.fillRect(0, 0, w, h)

    // Subtle archival drafting dot grid
    const gridSpacing = 36 * cam.zoom
    if (gridSpacing >= 12) {
      const offsetX = (((-cam.x * cam.zoom + w / 2) % gridSpacing) + gridSpacing) % gridSpacing
      const offsetY = (((-cam.y * cam.zoom + h / 2) % gridSpacing) + gridSpacing) % gridSpacing
      ctx.fillStyle = pal.dot
      for (let gx = offsetX; gx < w; gx += gridSpacing) {
        for (let gy = offsetY; gy < h; gy += gridSpacing) {
          ctx.fillRect(gx - 0.75, gy - 0.75, 1.5, 1.5)
        }
      }
    }

    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.scale(cam.zoom, cam.zoom)
    ctx.translate(-cam.x, -cam.y)

    const focusId = s.hoveredId ?? s.selectedId
    const hasSearch = s.searchQuery.trim().length > 0
    const focusOutgoing = focusId ? new Set(s.graph.outgoingIds.get(focusId) ?? []) : null
    const focusIncoming = focusId ? new Set(s.graph.backlinkIds.get(focusId) ?? []) : null
    const focusNeighbors = focusId ? (s.graph.adjacency.get(focusId) ?? null) : null
    const inSpotlight = focusId !== null && s.visibleSet.has(focusId)

    // 1. Edges (dimmed background edges first, highlighted edges second)
    const invZoom = 1 / Math.max(0.35, cam.zoom)
    const highlightedEdges: Array<{
      a: GraphNode
      b: GraphNode
      isOut: boolean
      isIn: boolean
      crossTrack: boolean
      kind: string
    }> = []

    ctx.lineCap = 'round'
    for (let i = 0; i < s.visibleEdges.length; i++) {
      const edge = s.visibleEdges[i]
      const a = s.graph.nodeById.get(edge.source)
      const b = s.graph.nodeById.get(edge.target)
      if (!a || !b) continue

      const touchesFocus = inSpotlight && (edge.source === focusId || edge.target === focusId)
      if (touchesFocus) {
        const other = edge.source === focusId ? edge.target : edge.source
        const isOut = Boolean(focusOutgoing?.has(other))
        const isIn = Boolean(focusIncoming?.has(other))
        highlightedEdges.push({ a, b, isOut, isIn, crossTrack: edge.crossTrack, kind: edge.kind })
        continue
      }

      let alpha = s.linkOpacity
      if (inSpotlight) alpha = 0.045
      else if (hasSearch) {
        const bothMatch = s.searchMatchSet.has(edge.source) && s.searchMatchSet.has(edge.target)
        alpha = bothMatch ? Math.min(0.65, s.linkOpacity * 2.1) : 0.04
      }
      if (alpha < 0.02) continue

      ctx.globalAlpha =
        edge.kind === 'portfolio'
          ? Math.min(0.65, alpha * 2.1)
          : edge.crossTrack
            ? alpha * 0.42
            : alpha * 0.9
      ctx.strokeStyle =
        edge.kind === 'tag'
          ? pal.tagEdge
          : edge.kind === 'portfolio'
            ? pal.portfolioEdge
            : edge.crossTrack
              ? pal.crossEdge
              : pal.edge
      ctx.lineWidth = (edge.kind === 'portfolio' ? 1.25 : 0.8) * Math.min(1.35, invZoom * 0.8)

      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      if (edge.crossTrack) {
        const mx = (a.x + b.x) / 2
        const my = (a.y + b.y) / 2
        const dx = b.x - a.x
        const dy = b.y - a.y
        ctx.quadraticCurveTo(mx - dy * 0.09, my + dx * 0.09, b.x, b.y)
      } else {
        ctx.lineTo(b.x, b.y)
      }
      ctx.stroke()

      if (s.showArrows && !inSpotlight && cam.zoom >= 0.75 && edge.kind === 'wikilink') {
        const targetIsB = Boolean(s.graph.outgoingIds.get(edge.source)?.includes(edge.target))
        const src = targetIsB ? a : b
        const dst = targetIsB ? b : a
        const ang = Math.atan2(dst.y - src.y, dst.x - src.x)
        const tipDist = dst.radius * s.nodeScale + 2
        ctx.fillStyle = pal.edge
        drawArrowhead(
          ctx,
          dst.x - Math.cos(ang) * tipDist,
          dst.y - Math.sin(ang) * tipDist,
          ang,
          5 * Math.min(1.2, invZoom),
        )
      }
    }

    // Highlighted spotlight edges with directional color & arrows
    for (const he of highlightedEdges) {
      const fromA =
        he.a.id === focusId ? he.isOut : he.b.id === focusId ? !he.isOut && he.isIn : true
      const src = fromA ? he.a : he.b
      const dst = fromA ? he.b : he.a
      const color = he.isOut ? pal.outHighlight : he.isIn ? pal.inHighlight : pal.tracks[src.track]

      ctx.globalAlpha = 0.88
      ctx.strokeStyle = color
      ctx.lineWidth = 1.65 * Math.min(1.5, invZoom * 0.9)
      ctx.beginPath()
      ctx.moveTo(src.x, src.y)
      ctx.lineTo(dst.x, dst.y)
      ctx.stroke()

      if ((he.isOut || he.isIn) && he.kind !== 'tag') {
        const ang = Math.atan2(dst.y - src.y, dst.x - src.x)
        const tipDist = dst.radius * s.nodeScale + 2.5
        ctx.fillStyle = color
        drawArrowhead(
          ctx,
          dst.x - Math.cos(ang) * tipDist,
          dst.y - Math.sin(ang) * tipDist,
          ang,
          6.5 * Math.min(1.3, invZoom * 0.95),
        )
      }
    }

    // 2. Nodes
    for (let i = 0; i < s.visibleNodes.length; i++) {
      const node = s.visibleNodes[i]
      const r = node.radius * s.nodeScale
      const isSelected = node.id === s.selectedId
      const isHovered = node.id === s.hoveredId
      const isNeighbor = Boolean(focusNeighbors?.has(node.id))
      const isMatch = hasSearch && s.searchMatchSet.has(node.id)

      let alpha = 1.0
      if (inSpotlight && !isSelected && !isHovered && !isNeighbor) {
        alpha = 0.16
      } else if (hasSearch && !isMatch && !isSelected && !isHovered) {
        alpha = 0.18
      } else if (s.localHops && (s.localHops.get(node.id) ?? 0) === 2 && !isHovered) {
        alpha = 0.72
      }

      ctx.globalAlpha = alpha
      ctx.fillStyle = nodeFillColor(node, pal)

      if (node.kind === 'tag') {
        ctx.beginPath()
        ctx.moveTo(node.x, node.y - r)
        ctx.lineTo(node.x + r, node.y)
        ctx.lineTo(node.x, node.y + r)
        ctx.lineTo(node.x - r, node.y)
        ctx.closePath()
        ctx.fill()
      } else if (node.kind === 'system') {
        drawRoundedRect(ctx, node.x - r * 0.92, node.y - r * 0.92, r * 1.84, r * 1.84, 2.2)
        ctx.fill()
        ctx.lineWidth = 1.2 * invZoom
        ctx.strokeStyle = pal.canvas
        ctx.stroke()
      } else if (node.kind === 'essay') {
        ctx.beginPath()
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.lineWidth = 1.3 * Math.min(1.4, invZoom)
        ctx.strokeStyle = pal.canvas
        ctx.beginPath()
        ctx.arc(node.x, node.y, Math.max(2, r - 2.1), 0, Math.PI * 2)
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Focus / selection / search match rings
      if (isSelected || isHovered || isMatch) {
        ctx.globalAlpha = isSelected || isHovered ? 0.95 : 0.75
        ctx.strokeStyle = isSelected ? pal.outHighlight : isHovered ? pal.ring : pal.inHighlight
        ctx.lineWidth = (isSelected ? 2.2 : 1.6) * Math.min(1.3, invZoom)
        ctx.beginPath()
        ctx.arc(node.x, node.y, r + 3.2 * Math.min(1.2, invZoom), 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    // 2b. Domain-continent headers drawn above nodes so dots never clip letters
    if (!s.localHops && !inSpotlight && cam.zoom < 1.35) {
      const centroids = new Map<
        KnowledgeTrackId,
        { sx: number; sy: number; count: number; minY: number }
      >()
      for (let i = 0; i < s.visibleNodes.length; i++) {
        const n = s.visibleNodes[i]
        if (n.kind !== 'note' || !n.note) continue
        const c = centroids.get(n.note.track)
        if (c) {
          c.sx += n.x
          c.sy += n.y
          c.count += 1
          if (n.y < c.minY) c.minY = n.y
        } else {
          centroids.set(n.note.track, { sx: n.x, sy: n.y, count: 1, minY: n.y })
        }
      }
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace'
      for (const track of KNOWLEDGE_TRACKS) {
        const c = centroids.get(track.id)
        if (!c || c.count < 3) continue
        const cx = c.sx / c.count
        const cy = c.minY - 14
        ctx.globalAlpha = s.lighting === 'night' ? 0.88 : 0.9
        ctx.lineJoin = 'round'
        ctx.lineWidth = 4
        ctx.strokeStyle = pal.canvas
        ctx.strokeText(`${track.label.toUpperCase()} · ${c.count}`, cx, cy)
        ctx.fillStyle = pal.tracks[track.id]
        ctx.fillText(`${track.label.toUpperCase()} · ${c.count}`, cx, cy)
      }
      ctx.globalAlpha = 1
    }

    ctx.restore()

    // 3. Crisp screen-space labels (with simple bounding-box decluttering)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const candidates: Array<{ node: GraphNode; priority: number; text: string }> = []
    const toScreenX = (wx: number) => (wx - cam.x) * cam.zoom + w / 2
    const toScreenY = (wy: number) => (wy - cam.y) * cam.zoom + h / 2

    for (let i = 0; i < s.visibleNodes.length; i++) {
      const node = s.visibleNodes[i]
      const sx = toScreenX(node.x)
      const sy = toScreenY(node.y)
      if (sx < -100 || sx > w + 100 || sy < -40 || sy > h + 40) continue

      const isSelected = node.id === s.selectedId
      const isHovered = node.id === s.hoveredId
      const isNeighbor = Boolean(focusNeighbors?.has(node.id))
      const isMatch = hasSearch && s.searchMatchSet.has(node.id)
      const isHub = node.kind === 'note' && node.degree >= 38

      let show = false
      let priority = node.degree
      if (isHovered) {
        show = true
        priority = 10000
      } else if (isSelected) {
        show = true
        priority = 9000
      } else if (isMatch) {
        show = true
        priority = 6000 + node.degree
      } else if (s.labelMode === 'all') {
        show = true
      } else if (s.labelMode === 'hubs') {
        show =
          (node.kind === 'note' && node.degree >= 24) ||
          node.kind === 'system' ||
          node.kind === 'essay'
      } else {
        // Auto mode: Obsidian-style progressive reveal so constellation stays breathable
        if (s.localHops) {
          show = (s.localHops.get(node.id) ?? 9) <= 1 || isHub
          if (cam.zoom >= 0.9) show = true
        } else if (inSpotlight) {
          show = isNeighbor && (cam.zoom >= 0.72 || (focusNeighbors?.size ?? 0) <= 16)
        } else if (node.kind === 'system' || node.kind === 'essay') {
          show = cam.zoom >= 0.45
        } else if (node.kind === 'tag') {
          show = cam.zoom >= 0.85
        } else if (isHub) {
          show = cam.zoom >= 0.42
        } else if (cam.zoom >= 1.15 && node.degree >= 16) {
          show = true
        } else if (cam.zoom >= 1.55 && node.degree >= 8) {
          show = true
        } else if (cam.zoom >= 2.1) {
          show = true
        }
      }

      if (show) {
        candidates.push({
          node,
          priority,
          text: isHovered || isSelected ? node.label : node.shortLabel,
        })
      }
    }

    candidates.sort((a, b) => b.priority - a.priority)
    const placed: Array<{ x1: number; y1: number; x2: number; y2: number }> = []
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'

    for (const c of candidates) {
      const isStrong = c.node.id === s.hoveredId || c.node.id === s.selectedId
      const isSearchHit = hasSearch && s.searchMatchSet.has(c.node.id)
      const usePill = isStrong || isSearchHit
      ctx.font = isStrong
        ? '600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace'
        : '500 10px ui-monospace, SFMono-Regular, Menlo, monospace'
      const sx = toScreenX(c.node.x)
      const sy = toScreenY(c.node.y) + c.node.radius * s.nodeScale * cam.zoom + (usePill ? 13 : 10)
      const metrics = ctx.measureText(c.text)
      const padX = usePill ? 6 : 2
      const pillW = metrics.width + padX * 2
      const pillH = isStrong ? 20 : 14
      const x1 = sx - pillW / 2
      const y1 = sy - pillH / 2
      const x2 = x1 + pillW
      const y2 = y1 + pillH

      if (!isStrong && s.labelMode !== 'all') {
        let overlaps = false
        for (let k = 0; k < placed.length; k++) {
          const p = placed[k]
          if (x1 < p.x2 + 4 && x2 > p.x1 - 4 && y1 < p.y2 + 3 && y2 > p.y1 - 3) {
            overlaps = true
            break
          }
        }
        if (overlaps) continue
      }
      placed.push({ x1, y1, x2, y2 })

      if (usePill) {
        ctx.globalAlpha = 0.96
        drawRoundedRect(ctx, x1, y1, pillW, pillH, 4)
        ctx.fillStyle = pal.labelBg
        ctx.fill()
        ctx.lineWidth = isStrong ? 1.2 : 0.85
        ctx.strokeStyle = isStrong ? pal.outHighlight : pal.inHighlight
        ctx.stroke()
        ctx.fillStyle = pal.labelText
        ctx.fillText(c.text, sx, sy + 0.5)
      } else {
        // Obsidian-style naked haloed typography — keeps graph web completely visible
        ctx.globalAlpha = s.lighting === 'night' ? 0.84 : 0.88
        ctx.lineJoin = 'round'
        ctx.lineWidth = 3.2
        ctx.strokeStyle = pal.canvas
        ctx.strokeText(c.text, sx, sy)
        ctx.fillStyle = pal.labelText
        ctx.fillText(c.text, sx, sy)
      }
    }

    ctx.globalAlpha = 1
  }, [])

  // Main animation scheduler (sleeps cleanly when physics & camera are idle)
  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return
    const tick = () => {
      rafRef.current = null
      let keepRunning = false

      const sim = simRef.current
      if (sim && !stateRef.current.isPaused) {
        const isDraggingNode = dragRef.current?.nodeId != null
        if ((!reducedMotionRef.current && sim.getEnergy() > 0.015) || isDraggingNode) {
          sim.step()
          if (sim.getEnergy() > 0.015 || isDraggingNode) {
            keepRunning = true
          }
        }
      }

      const tgt = targetCameraRef.current
      if (tgt) {
        const cam = cameraRef.current
        const lerp = 0.2
        cam.x += (tgt.x - cam.x) * lerp
        cam.y += (tgt.y - cam.y) * lerp
        cam.zoom += (tgt.zoom - cam.zoom) * lerp
        if (
          Math.abs(tgt.x - cam.x) < 0.4 &&
          Math.abs(tgt.y - cam.y) < 0.4 &&
          Math.abs(tgt.zoom - cam.zoom) < 0.004
        ) {
          cameraRef.current = tgt
          targetCameraRef.current = null
        } else {
          keepRunning = true
        }
      }

      drawFrame()
      if (keepRunning) {
        rafRef.current = window.requestAnimationFrame(tick)
      }
    }
    rafRef.current = window.requestAnimationFrame(tick)
  }, [drawFrame])

  // ResizeObserver for crisp Retina DPR canvas sizing
  useEffect(() => {
    const el = containerRef.current
    const canvas = canvasRef.current
    if (!el || !canvas) return

    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      sizeRef.current = { w: Math.max(10, rect.width), h: Math.max(10, rect.height), dpr }
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      drawFrame()
    }

    updateSize()
    const ro = new ResizeObserver(updateSize)
    ro.observe(el)
    return () => {
      ro.disconnect()
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [drawFrame])

  // Initial camera fit (or focus initial `?focus=` node)
  const didInitialFitRef = useRef(false)
  useEffect(() => {
    if (didInitialFitRef.current) return
    didInitialFitRef.current = true
    if (initialFocus && graph.nodeById.has(initialFocus)) {
      if (initialModeParam === 'local') {
        fitCamera(visibleNodes, true)
      } else {
        focusCameraOnNode(initialFocus, 1.35)
      }
    } else {
      fitCamera(visibleNodes, true)
    }
    ensureLoop()
  }, [
    initialFocus,
    initialModeParam,
    graph,
    visibleNodes,
    fitCamera,
    focusCameraOnNode,
    ensureLoop,
  ])

  // Redraw when display/filter/theme state changes
  const renderRevision = useMemo(
    () => [
      lighting,
      visibleNodes,
      visibleEdges,
      searchQuery,
      selectedId,
      hoveredId,
      showArrows,
      labelMode,
      linkOpacity,
      nodeScale,
      isPaused,
      forces,
    ],
    [
      lighting,
      visibleNodes,
      visibleEdges,
      searchQuery,
      selectedId,
      hoveredId,
      showArrows,
      labelMode,
      linkOpacity,
      nodeScale,
      isPaused,
      forces,
    ],
  )
  useEffect(() => {
    if (renderRevision.length === 0) return
    drawFrame()
    ensureLoop()
  }, [renderRevision, drawFrame, ensureLoop])

  // Re-fit smoothly when switching between Global and Local mode
  const prevModeRef = useRef<GraphMode>(graphMode)
  useEffect(() => {
    if (prevModeRef.current !== graphMode) {
      prevModeRef.current = graphMode
      fitCamera(visibleNodes, false)
      ensureLoop()
    }
  }, [graphMode, visibleNodes, fitCamera, ensureLoop])

  // Escape closes inspector / mobile drawer; `/` focuses search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT'
      if (e.key === 'Escape') {
        if (selectedId) setSelectedId(null)
        else if (controlsOpen && window.innerWidth < 1024) setControlsOpen(false)
      } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        setControlsOpen(true)
        window.setTimeout(() => searchInputRef.current?.focus(), 0)
      } else if (e.key === '0' && !typing && !e.metaKey && !e.ctrlKey) {
        fitCamera(undefined, false)
        ensureLoop()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedId, controlsOpen, fitCamera, ensureLoop])

  // Hit-testing helper (screen → world → nearest visible node)
  const screenToWorld = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return { wx: 0, wy: 0, sx: 0, sy: 0 }
    const sx = clientX - rect.left
    const sy = clientY - rect.top
    const cam = cameraRef.current
    return {
      wx: (sx - sizeRef.current.w / 2) / cam.zoom + cam.x,
      wy: (sy - sizeRef.current.h / 2) / cam.zoom + cam.y,
      sx,
      sy,
    }
  }

  const pickNodeAt = (wx: number, wy: number): GraphNode | null => {
    const s = stateRef.current
    const hitPad = 6 / Math.max(0.4, cameraRef.current.zoom)
    let best: GraphNode | null = null
    let bestDist = Infinity
    for (let i = s.visibleNodes.length - 1; i >= 0; i--) {
      const n = s.visibleNodes[i]
      const r = n.radius * s.nodeScale + hitPad
      const dx = wx - n.x
      const dy = wy - n.y
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d <= r && d < bestDist) {
        best = n
        bestDist = d
      }
    }
    return best
  }

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.setPointerCapture(e.pointerId)
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    targetCameraRef.current = null

    if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values())
      pinchRef.current = {
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y),
        zoom: cameraRef.current.zoom,
      }
      dragRef.current = null
      return
    }

    const { wx, wy } = screenToWorld(e.clientX, e.clientY)
    const hit = pickNodeAt(wx, wy)
    if (hit) {
      hit.fx = hit.x
      hit.fy = hit.y
      simRef.current?.reheat(0.45)
    }
    dragRef.current = {
      pointerId: e.pointerId,
      nodeId: hit?.id ?? null,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const [p1, p2] = Array.from(pointersRef.current.values())
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y)
      if (pinchRef.current.dist > 5) {
        cameraRef.current.zoom = Math.max(
          0.22,
          Math.min(4.5, (pinchRef.current.zoom * dist) / pinchRef.current.dist),
        )
        drawFrame()
      }
      return
    }

    const drag = dragRef.current
    if (drag && drag.pointerId === e.pointerId) {
      const dx = e.clientX - drag.lastX
      const dy = e.clientY - drag.lastY
      drag.lastX = e.clientX
      drag.lastY = e.clientY
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) >= 5) {
        drag.moved = true
      }

      if (drag.nodeId) {
        const { wx, wy } = screenToWorld(e.clientX, e.clientY)
        const node = graph.nodeById.get(drag.nodeId)
        if (node) {
          node.fx = wx
          node.fy = wy
          node.x = wx
          node.y = wy
          simRef.current?.reheat(0.35)
          ensureLoop()
        }
      } else {
        cameraRef.current.x -= dx / cameraRef.current.zoom
        cameraRef.current.y -= dy / cameraRef.current.zoom
        drawFrame()
      }
      return
    }

    // Hover spotlight when not dragging
    const { wx, wy } = screenToWorld(e.clientX, e.clientY)
    const hit = pickNodeAt(wx, wy)
    const nextHover = hit?.id ?? null
    if (nextHover !== hoveredId) {
      setHoveredId(nextHover)
    }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId)
    if (pointersRef.current.size < 2) pinchRef.current = null
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    dragRef.current = null

    if (drag.nodeId) {
      const node = graph.nodeById.get(drag.nodeId)
      if (node) {
        node.fx = null
        node.fy = null
      }
      if (!drag.moved) {
        setSelectedId(drag.nodeId)
      }
    } else if (!drag.moved) {
      setSelectedId(null)
    }
  }

  const onDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { wx, wy } = screenToWorld(e.clientX, e.clientY)
    const hit = pickNodeAt(wx, wy)
    if (hit?.href) {
      router.push(hit.href)
    } else if (hit?.kind === 'tag' && hit.tagName) {
      setSearchQuery(hit.tagName)
      setControlsOpen(true)
    }
  }

  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    targetCameraRef.current = null
    const { wx, wy, sx, sy } = screenToWorld(e.clientX, e.clientY)
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12
    const nextZoom = Math.max(0.22, Math.min(4.5, cameraRef.current.zoom * factor))
    cameraRef.current.zoom = nextZoom
    cameraRef.current.x = wx - (sx - sizeRef.current.w / 2) / nextZoom
    cameraRef.current.y = wy - (sy - sizeRef.current.h / 2) / nextZoom
    drawFrame()
  }

  // Non-passive wheel listener so scrolling zooms cleanly without scrolling viewport
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const stop = (e: WheelEvent) => e.preventDefault()
    canvas.addEventListener('wheel', stop, { passive: false })
    return () => canvas.removeEventListener('wheel', stop)
  }, [])

  const selectAndFocusNode = useCallback(
    (nodeId: string) => {
      const node = graph.nodeById.get(nodeId)
      if (!node) return
      setSelectedId(nodeId)
      if (node.kind === 'note' && node.note && !activeTracks.has(node.note.track)) {
        const track = node.note.track
        setActiveTracks((prev) => {
          const next = new Set(prev)
          next.add(track)
          return next
        })
      }
      focusCameraOnNode(nodeId, 1.35)
      ensureLoop()
    },
    [graph.nodeById, activeTracks, focusCameraOnNode, ensureLoop],
  )

  const toggleTrack = (trackId: KnowledgeTrackId) => {
    setActiveTracks((prev) => {
      const next = new Set(prev)
      if (next.has(trackId)) {
        if (next.size > 1) next.delete(trackId)
      } else {
        next.add(trackId)
      }
      return next
    })
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchMatchSet.size > 0) {
      e.preventDefault()
      const firstId = Array.from(searchMatchSet)[0]
      if (firstId) selectAndFocusNode(firstId)
    }
  }

  const resetAllFilters = () => {
    setSearchQuery('')
    setActiveTracks(new Set(ALL_TRACK_IDS))
    setSelectedChapter('all')
    setOnlySim(false)
    setOnlyFigure(false)
    setOnlyHubs(false)
    setGraphMode('global')
    fitCamera(graph.nodes, false)
    ensureLoop()
  }

  const selectedNode = selectedId ? (graph.nodeById.get(selectedId) ?? null) : null
  const outgoingNodes = useMemo(() => {
    if (!selectedNode) return []
    return (graph.outgoingIds.get(selectedNode.id) ?? [])
      .map((id) => graph.nodeById.get(id))
      .filter((n): n is GraphNode => n !== undefined)
  }, [selectedNode, graph])

  const backlinkNodes = useMemo(() => {
    if (!selectedNode) return []
    return (graph.backlinkIds.get(selectedNode.id) ?? [])
      .map((id) => graph.nodeById.get(id))
      .filter((n): n is GraphNode => n !== undefined)
  }, [selectedNode, graph])

  const tagConnectedNodes = useMemo(() => {
    if (!selectedNode || selectedNode.kind !== 'tag') return []
    return Array.from(graph.adjacency.get(selectedNode.id) ?? [])
      .map((id) => graph.nodeById.get(id))
      .filter((n): n is GraphNode => n !== undefined)
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [selectedNode, graph])

  const pal = PALETTES[lighting]
  const lightingLabel =
    lighting === 'morning'
      ? 'Morning paper (switch to Golden)'
      : lighting === 'golden'
        ? 'Golden paper (switch to Night)'
        : 'Night ink (switch to Morning)'

  const zoomStep = (multiplier: number) => {
    cameraRef.current.zoom = Math.max(0.22, Math.min(4.5, cameraRef.current.zoom * multiplier))
    targetCameraRef.current = null
    drawFrame()
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
    >
      {/* Top Studio Header */}
      <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/knowledge"
            className="press-target inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[6px] px-1.5 font-mono text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] sm:px-2"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span className="sm:hidden">Vault</span>
            <span className="hidden sm:inline">Knowledge Vault</span>
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-[var(--hairline-strong)] sm:inline-block"
          />
          <h1 className="whitespace-nowrap font-serif text-lg leading-tight text-[var(--ink-primary)] sm:text-xl">
            Knowledge Graph
          </h1>
          <span className="hidden rounded-[6px] border border-[var(--hairline)] bg-[var(--bg-recess)] px-2 py-0.5 font-mono text-xs tabular-nums text-[var(--ink-muted)] xl:inline-flex">
            {visibleNodes.length} nodes · {visibleEdges.length} links
          </span>
        </div>

        <nav
          aria-label="Knowledge graph controls"
          className="flex shrink-0 items-center gap-1 sm:gap-1.5"
        >
          {/* Global / Local Mode Switch */}
          <div className="flex items-center rounded-[7px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] p-0.5 font-mono text-xs">
            <button
              type="button"
              aria-pressed={graphMode === 'global'}
              onClick={() => setGraphMode('global')}
              className={`min-h-8 rounded-[5px] px-2.5 font-medium transition-colors ${
                graphMode === 'global'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Global
            </button>
            <button
              type="button"
              aria-pressed={graphMode === 'local'}
              disabled={!selectedId}
              title={
                selectedId ? 'Isolate neighborhood around selected node' : 'Select a node first'
              }
              onClick={() => setGraphMode('local')}
              className={`min-h-8 rounded-[5px] px-2.5 font-medium transition-colors disabled:opacity-40 ${
                graphMode === 'local'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Local
            </button>
          </div>

          {graphMode === 'local' ? (
            <div className="hidden items-center rounded-[7px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] p-0.5 font-mono text-xs sm:flex">
              <button
                type="button"
                aria-pressed={localDepth === 1}
                onClick={() => setLocalDepth(1)}
                className={`min-h-8 rounded-[5px] px-2 ${
                  localDepth === 1
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                1-hop
              </button>
              <button
                type="button"
                aria-pressed={localDepth === 2}
                onClick={() => setLocalDepth(2)}
                className={`min-h-8 rounded-[5px] px-2 ${
                  localDepth === 2
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                2-hop
              </button>
            </div>
          ) : null}

          <button
            type="button"
            aria-expanded={controlsOpen}
            aria-label="Toggle graph controls panel"
            onClick={() => setControlsOpen((prev) => !prev)}
            className={`press-target inline-flex h-10 items-center gap-1.5 rounded-[6px] border px-2.5 font-mono text-xs ${
              controlsOpen
                ? 'border-[var(--accent-primary)] bg-[var(--bg-recess)] text-[var(--ink-primary)]'
                : 'border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)]'
            }`}
          >
            <SlidersHorizontal
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span className="hidden md:inline">Controls</span>
          </button>

          <Link
            href="/knowledge/lab"
            aria-label="Interactive Visual Lab"
            className="press-target hidden h-10 items-center gap-1.5 rounded-[6px] px-2 font-mono text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] md:inline-flex"
          >
            <Play className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Lab</span>
          </Link>

          <Link
            href="/knowledge/figures"
            aria-label="SVG gallery"
            className="press-target hidden h-10 items-center gap-1.5 rounded-[6px] px-2 font-mono text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] lg:inline-flex"
          >
            <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>SVGs</span>
          </Link>

          <button
            type="button"
            onClick={cycleLighting}
            aria-label={lightingLabel}
            title={lightingLabel}
            className="press-target flex h-10 w-10 items-center justify-center rounded-[6px] text-[var(--accent-primary-text)] hover:bg-[var(--bg-recess)]"
          >
            {lighting === 'morning' ? (
              <Sun className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            ) : lighting === 'golden' ? (
              <Sunset className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>

          <Link
            href="/"
            className="press-target hidden h-10 items-center rounded-[6px] px-2 font-mono text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] sm:inline-flex"
          >
            Home
          </Link>
        </nav>
      </header>

      {/* Main Split Workspace */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Obsidian Controls Panel */}
        {controlsOpen ? (
          <aside
            aria-label="Graph filters and physics controls"
            className="absolute inset-y-0 left-0 z-20 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 shadow-lg lg:static lg:z-0 lg:shrink-0 lg:shadow-none"
          >
            <div className="mb-3 flex items-center justify-between lg:hidden">
              <span className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                {visibleNodes.length} nodes · {visibleEdges.length} links
              </span>
              <button
                type="button"
                aria-label="Close controls panel"
                onClick={() => setControlsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <label htmlFor="graph-search-input" className="sr-only">
                Search nodes by title, code, chapter, or tag
              </label>
              <input
                id="graph-search-input"
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search title, code, or tag (/)"
                className="h-9 w-full rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] pl-8 pr-7 font-mono text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear graph search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
            {searchQuery.trim() ? (
              <p className="mt-1.5 font-mono text-[11px] text-[var(--ink-muted)]">
                {searchMatchSet.size} {searchMatchSet.size === 1 ? 'match' : 'matches'} · Enter to
                focus
              </p>
            ) : null}

            {/* Domain Groups */}
            <section className="mt-4 border-t border-[var(--hairline)] pt-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                  Domains
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTracks(new Set(ALL_TRACK_IDS))}
                  className="font-mono text-[11px] text-[var(--accent-primary-text)] hover:underline"
                >
                  All
                </button>
              </div>
              <div className="space-y-1">
                {KNOWLEDGE_TRACKS.map((track) => {
                  const active = activeTracks.has(track.id)
                  return (
                    <button
                      key={track.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleTrack(track.id)}
                      className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                        active
                          ? 'bg-[var(--bg-recess)] font-medium text-[var(--ink-primary)]'
                          : 'text-[var(--ink-muted)] opacity-60 hover:opacity-90'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: pal.tracks[track.id] }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{track.label}</span>
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                        {trackCounts.get(track.id) ?? 0}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Filters & Overlays */}
            <section className="mt-4 border-t border-[var(--hairline)] pt-3">
              <h2 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Filters &amp; Layers
              </h2>
              <label htmlFor="graph-chapter-filter" className="sr-only">
                Filter by chapter
              </label>
              <select
                id="graph-chapter-filter"
                value={selectedChapter}
                onChange={(e) => setSelectedChapter(e.target.value)}
                className="mb-2.5 h-8 w-full rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="all">All {chapters.length} chapters</option>
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.number} — {ch.title} ({ch.noteCount})
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Has sim', active: onlySim, toggle: () => setOnlySim((v) => !v) },
                  {
                    label: 'Has figure',
                    active: onlyFigure,
                    toggle: () => setOnlyFigure((v) => !v),
                  },
                  {
                    label: 'Hubs (≥12)',
                    active: onlyHubs,
                    toggle: () => setOnlyHubs((v) => !v),
                  },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    aria-pressed={chip.active}
                    onClick={chip.toggle}
                    className={`rounded-md border px-2 py-1 font-mono text-[11px] transition-colors ${
                      chip.active
                        ? 'border-[var(--accent-cobalt)] bg-[var(--bg-recess)] font-medium text-[var(--accent-cobalt)]'
                        : 'border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)]'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[var(--ink-secondary)]">
                    <span
                      className="inline-block h-2.5 w-2.5 rotate-45"
                      style={{ backgroundColor: pal.tagColor }}
                      aria-hidden="true"
                    />
                    <span>Show #tags</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={includeTags}
                    onChange={(e) => setIncludeTags(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[var(--ink-secondary)]">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-[2px]"
                      style={{ backgroundColor: pal.systemColor }}
                      aria-hidden="true"
                    />
                    <span>Systems &amp; essays</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={includePortfolio}
                    onChange={(e) => setIncludePortfolio(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                </label>
              </div>
            </section>

            {/* Display */}
            <details open className="mt-4 border-t border-[var(--hairline)] pt-3">
              <summary className="cursor-pointer font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Display
              </summary>
              <div className="mt-2.5 space-y-3 text-xs">
                <label className="flex cursor-pointer items-center justify-between">
                  <span className="text-[var(--ink-secondary)]">Show link arrows</span>
                  <input
                    type="checkbox"
                    checked={showArrows}
                    onChange={(e) => setShowArrows(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                </label>

                <div>
                  <span className="mb-1 block text-[var(--ink-secondary)]">Labels</span>
                  <div className="grid grid-cols-3 gap-1 font-mono text-[11px]">
                    {(['auto', 'hubs', 'all'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={labelMode === m}
                        onClick={() => setLabelMode(m)}
                        className={`rounded border py-1 capitalize ${
                          labelMode === m
                            ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                            : 'border-[var(--hairline)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="flex justify-between text-[var(--ink-secondary)]">
                    <span>Link opacity</span>
                    <span className="font-mono tabular-nums">{linkOpacity.toFixed(2)}</span>
                  </span>
                  <input
                    type="range"
                    min={0.08}
                    max={0.7}
                    step={0.02}
                    value={linkOpacity}
                    onChange={(e) => setLinkOpacity(Number(e.target.value))}
                    className="mt-1 w-full accent-[var(--accent-primary)]"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between text-[var(--ink-secondary)]">
                    <span>Node scale</span>
                    <span className="font-mono tabular-nums">{nodeScale.toFixed(2)}×</span>
                  </span>
                  <input
                    type="range"
                    min={0.7}
                    max={1.6}
                    step={0.05}
                    value={nodeScale}
                    onChange={(e) => setNodeScale(Number(e.target.value))}
                    className="mt-1 w-full accent-[var(--accent-primary)]"
                  />
                </label>
              </div>
            </details>

            {/* Forces */}
            <details className="mt-4 border-t border-[var(--hairline)] pt-3">
              <summary className="cursor-pointer font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Forces
              </summary>
              <div className="mt-2.5 space-y-3 text-xs">
                <label className="block">
                  <span className="flex justify-between text-[var(--ink-secondary)]">
                    <span>Cluster gravity</span>
                    <span className="font-mono tabular-nums">
                      {forces.clusterStrength.toFixed(3)}
                    </span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={0.16}
                    step={0.005}
                    value={forces.clusterStrength}
                    onChange={(e) =>
                      setForces((f) => ({ ...f, clusterStrength: Number(e.target.value) }))
                    }
                    className="mt-1 w-full accent-[var(--accent-primary)]"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between text-[var(--ink-secondary)]">
                    <span>Repel force</span>
                    <span className="font-mono tabular-nums">{forces.repelStrength}</span>
                  </span>
                  <input
                    type="range"
                    min={120}
                    max={900}
                    step={20}
                    value={forces.repelStrength}
                    onChange={(e) =>
                      setForces((f) => ({ ...f, repelStrength: Number(e.target.value) }))
                    }
                    className="mt-1 w-full accent-[var(--accent-primary)]"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between text-[var(--ink-secondary)]">
                    <span>Link distance</span>
                    <span className="font-mono tabular-nums">{forces.linkDistance}</span>
                  </span>
                  <input
                    type="range"
                    min={35}
                    max={140}
                    step={5}
                    value={forces.linkDistance}
                    onChange={(e) =>
                      setForces((f) => ({ ...f, linkDistance: Number(e.target.value) }))
                    }
                    className="mt-1 w-full accent-[var(--accent-primary)]"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    didInitialFitRef.current = false
                    setLayoutVersion((v) => v + 1)
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] py-1.5 font-mono text-xs text-[var(--ink-primary)] hover:border-[var(--accent-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Re-scatter layout</span>
                </button>
              </div>
            </details>

            {/* Footer stats + reset */}
            <div className="mt-auto border-t border-[var(--hairline)] pt-3">
              <p className="font-mono text-[11px] leading-5 tabular-nums text-[var(--ink-muted)]">
                {totalNotes} notes · {totalLinks.toLocaleString()} edges ·{' '}
                {Math.round(totalWords / 1000)}k words · {totalFigures} SVGs · {totalSimulations}{' '}
                sims
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-2 font-mono text-xs text-[var(--accent-primary-text)] hover:underline"
              >
                Reset view &amp; filters
              </button>
            </div>
          </aside>
        ) : null}

        {/* Interactive Canvas */}
        <div
          ref={containerRef}
          className="relative min-w-0 flex-1 overflow-hidden touch-none select-none"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={onDoubleClick}
            onWheel={onWheel}
            aria-label="Interactive knowledge graph canvas"
            className={`block h-full w-full ${hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
          />

          {/* Bottom-left subtle legend */}
          <div className="pointer-events-none absolute bottom-3 left-3 hidden items-center gap-3 rounded-md border border-[var(--hairline)] bg-[var(--bg-surface)]/90 px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-muted)] backdrop-blur-sm sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: pal.outHighlight }}
              />
              Outgoing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: pal.inHighlight }} />
              Backlink
            </span>
            <span className="hidden text-[var(--ink-muted)] md:inline">
              Drag node · Double-click to open · Scroll to zoom
            </span>
          </div>

          {/* Bottom-right Zoom / Fit / Physics HUD */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-surface)]/95 p-1 backdrop-blur-sm">
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => zoomStep(1.25)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => zoomStep(0.8)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Fit entire graph in view"
              title="Fit all (0)"
              onClick={() => {
                fitCamera(undefined, false)
                ensureLoop()
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={isPaused ? 'Resume physics simulation' : 'Pause physics simulation'}
              aria-pressed={isPaused}
              onClick={() => setIsPaused((p) => !p)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Right Node Inspector */}
        {selectedNode ? (
          <aside
            aria-label="Selected node details"
            className="absolute inset-y-0 right-0 z-20 flex w-80 max-w-[90vw] flex-col overflow-y-auto border-l border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 shadow-lg lg:static lg:z-0 lg:shrink-0 lg:shadow-none"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
                <span
                  className={`h-2.5 w-2.5 shrink-0 ${
                    selectedNode.kind === 'tag'
                      ? 'rotate-45'
                      : selectedNode.kind === 'system'
                        ? 'rounded-[2px]'
                        : 'rounded-full'
                  }`}
                  style={{ backgroundColor: nodeFillColor(selectedNode, pal) }}
                  aria-hidden="true"
                />
                <span className="truncate">
                  {selectedNode.kind === 'note' && selectedNode.note
                    ? `Ch ${selectedNode.note.chapterNumber} · ${selectedNode.note.code ? `Note ${selectedNode.note.code}` : 'Guide'}`
                    : selectedNode.kind === 'system'
                      ? 'Shipped System'
                      : selectedNode.kind === 'essay'
                        ? 'Blog Essay'
                        : 'Shared Tag'}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close node inspector"
                onClick={() => setSelectedId(null)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h2 className="mt-2.5 font-serif text-xl font-medium leading-snug text-[var(--ink-primary)] [overflow-wrap:anywhere]">
              {selectedNode.kind === 'note' && selectedNode.note
                ? selectedNode.note.title
                : selectedNode.label}
            </h2>

            {selectedNode.kind === 'note' && selectedNode.note ? (
              <p className="mt-1.5 font-mono text-[11px] leading-5 tabular-nums text-[var(--ink-muted)]">
                {TRACK_LABELS.get(selectedNode.note.track)} · {selectedNode.note.readingMinutes} min
                · {selectedNode.note.wordCount.toLocaleString()}w ·{' '}
                <span className="whitespace-nowrap">
                  {selectedNode.outDegree} out · {selectedNode.inDegree} in
                </span>
              </p>
            ) : (
              <p className="mt-1.5 font-mono text-[11px] text-[var(--ink-muted)]">
                {selectedNode.subtitle ?? `${selectedNode.degree} connections`}
              </p>
            )}

            {/* Badges */}
            {selectedNode.kind === 'note' && selectedNode.note ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                {selectedNode.note.hasMath ? (
                  <span className="rounded bg-[var(--bg-recess)] px-1.5 py-0.5 text-[var(--ink-secondary)]">
                    KaTeX
                  </span>
                ) : null}
                {selectedNode.note.hasMermaid ? (
                  <span className="rounded bg-[var(--bg-recess)] px-1.5 py-0.5 text-[var(--ink-secondary)]">
                    Mermaid
                  </span>
                ) : null}
                {selectedNode.note.figures.length > 0 ? (
                  <span className="rounded bg-[var(--bg-recess)] px-1.5 py-0.5 text-[var(--accent-primary-text)]">
                    {selectedNode.note.figures.length} SVG
                  </span>
                ) : null}
                {selectedNode.note.simIds.length > 0 ? (
                  <span className="rounded bg-[var(--bg-recess)] px-1.5 py-0.5 text-[var(--accent-cobalt)]">
                    {selectedNode.note.simIds.length} Sim
                  </span>
                ) : null}
              </div>
            ) : null}

            {selectedNode.kind === 'note' && selectedNode.note?.summary ? (
              <p className="mt-3 text-sm leading-6 text-[var(--ink-secondary)] [overflow-wrap:anywhere]">
                {selectedNode.note.summary}
              </p>
            ) : null}

            {/* Primary Actions */}
            <div className="mt-4 flex flex-col gap-2">
              {selectedNode.href ? (
                <Link
                  href={selectedNode.href}
                  className="press-target inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md bg-[var(--ink-primary)] px-3 text-xs font-medium text-[var(--bg-canvas)] hover:opacity-90"
                >
                  <span>
                    {selectedNode.kind === 'note'
                      ? 'Open monograph'
                      : selectedNode.kind === 'system'
                        ? 'Open project dossier'
                        : 'Open essay'}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : null}

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setGraphMode((m) => (m === 'local' ? 'global' : 'local'))}
                  className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md border px-2.5 font-mono text-xs ${
                    graphMode === 'local'
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-recess)] text-[var(--accent-primary-text)]'
                      : 'border-[var(--hairline-strong)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  <Focus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{graphMode === 'local' ? 'Show global graph' : 'Isolate local graph'}</span>
                </button>
              </div>
            </div>

            {/* Paired Sims */}
            {selectedNode.kind === 'note' &&
            selectedNode.note &&
            selectedNode.note.simIds.length > 0 ? (
              <section className="mt-4 border-t border-[var(--hairline)] pt-3">
                <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                  Paired Simulations
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.note.simIds.map((simId) => (
                    <Link
                      key={simId}
                      href={`/knowledge/lab?sim=${encodeURIComponent(simId)}`}
                      className="inline-flex items-center gap-1 rounded border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] px-2 py-1 font-mono text-[11px] text-[var(--accent-cobalt)] hover:border-[var(--accent-cobalt)]"
                    >
                      <Play className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>{simId}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Tags */}
            {selectedNode.kind === 'note' &&
            selectedNode.note &&
            selectedNode.note.tags.length > 0 ? (
              <section className="mt-4 border-t border-[var(--hairline)] pt-3">
                <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-1">
                  {selectedNode.note.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSearchQuery(tag)
                        setControlsOpen(true)
                      }}
                      className="rounded bg-[var(--bg-recess)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Outgoing / Backlinks / Tag Members */}
            {selectedNode.kind === 'tag' ? (
              <section className="mt-4 border-t border-[var(--hairline)] pt-3">
                <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                  Tagged monographs ({tagConnectedNodes.length})
                </h3>
                <ul className="space-y-1">
                  {tagConnectedNodes.map((n) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => selectAndFocusNode(n.id)}
                        className="flex w-full items-baseline gap-1.5 rounded px-1.5 py-1 text-left text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: nodeFillColor(n, pal) }}
                        />
                        <span className="truncate">{n.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <>
                <section className="mt-4 border-t border-[var(--hairline)] pt-3">
                  <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    Outgoing links ({outgoingNodes.length})
                  </h3>
                  {outgoingNodes.length === 0 ? (
                    <p className="text-xs text-[var(--ink-muted)]">No outgoing wikilinks.</p>
                  ) : (
                    <ul className="space-y-1">
                      {outgoingNodes.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => selectAndFocusNode(n.id)}
                            className="flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
                          >
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: nodeFillColor(n, pal) }}
                            />
                            <span className="truncate">{n.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="mt-4 border-t border-[var(--hairline)] pt-3">
                  <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    Backlinks ({backlinkNodes.length})
                  </h3>
                  {backlinkNodes.length === 0 ? (
                    <p className="text-xs text-[var(--ink-muted)]">No incoming references yet.</p>
                  ) : (
                    <ul className="space-y-1">
                      {backlinkNodes.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => selectAndFocusNode(n.id)}
                            className="flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
                          >
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: nodeFillColor(n, pal) }}
                            />
                            <span className="truncate">{n.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}
          </aside>
        ) : null}
      </div>
    </main>
  )
}
