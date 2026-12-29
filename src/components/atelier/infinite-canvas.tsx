'use client'

import { Minus, Plus, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CanvasEdges } from './canvas-edges'
import type { CanvasEdgeData } from './types'

export interface PositionedNode {
  id: string
  x: number
  y: number
  tilt?: number
  zIndex?: number
  draggable?: boolean
  content: React.ReactNode
}

interface ContentBounds {
  x: number
  y: number
  width: number
  height: number
}

interface InfiniteCanvasProps {
  nodes: PositionedNode[]
  edges: CanvasEdgeData[]
  contentBounds: ContentBounds
  onNodeMove?: (nodeId: string, worldX: number, worldY: number) => void
  onNodeDrop?: (nodeId: string, worldX: number, worldY: number, el: HTMLElement | null) => void
  onCanvasDragState?: (nodeId: string | null, worldX: number, worldY: number) => void
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

export function InfiniteCanvas({
  nodes,
  edges,
  contentBounds,
  onNodeMove,
  onNodeDrop,
  onCanvasDragState,
}: InfiniteCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)

  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 })
  const [panning, setPanning] = useState(false)
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null)
  const [overrides, setOverrides] = useState<Record<string, { x: number; y: number }>>({})

  const cameraRef = useRef(camera)
  cameraRef.current = camera
  const panStateRef = useRef<{ startX: number; startY: number; camX: number; camY: number } | null>(
    null,
  )
  const dragStateRef = useRef<{
    id: string
    el: HTMLElement
    startX: number
    startY: number
    nodeX: number
    nodeY: number
    moved: boolean
  } | null>(null)

  const applyCameraToDom = useCallback((cam: { x: number; y: number; zoom: number }) => {
    const world = worldRef.current
    const vp = viewportRef.current
    if (world) {
      world.style.transform = `translate3d(${Math.round(cam.x)}px, ${Math.round(cam.y)}px, 0) scale(${cam.zoom})`
    }
    if (vp) {
      const dot = Math.max(18, Math.round(28 * cam.zoom))
      vp.style.backgroundSize = `${dot}px ${dot}px`
      vp.style.backgroundPosition = `${Math.round(cam.x)}px ${Math.round(cam.y)}px`
    }
  }, [])

  const fitView = useCallback(() => {
    const vp = viewportRef.current
    if (!vp) return
    const vw = vp.clientWidth
    const vh = vp.clientHeight
    if (vw < 10 || vh < 10) return
    const padX = 72
    const padY = 96
    const zoom = clamp(
      Math.min((vw - padX) / contentBounds.width, (vh - padY) / contentBounds.height),
      0.55,
      1.04,
    )
    const cx = contentBounds.x + contentBounds.width / 2
    const cy = contentBounds.y + contentBounds.height / 2
    setCamera({
      x: vw / 2 - cx * zoom,
      y: (vh - 28) / 2 - cy * zoom,
      zoom,
    })
  }, [contentBounds])

  useEffect(() => {
    fitView()
    const vp = viewportRef.current
    if (!vp) return
    const ro = new ResizeObserver(() => fitView())
    ro.observe(vp)
    return () => ro.disconnect()
  }, [fitView])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === '0') {
        event.preventDefault()
        setOverrides({})
        fitView()
      } else if (event.key === '=' || event.key === '+') {
        event.preventDefault()
        setCamera((prev) => ({ ...prev, zoom: clamp(prev.zoom * 1.12, 0.45, 1.85) }))
      } else if (event.key === '-') {
        event.preventDefault()
        setCamera((prev) => ({ ...prev, zoom: clamp(prev.zoom / 1.12, 0.45, 1.85) }))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [fitView])

  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const rect = vp.getBoundingClientRect()
      const mx = event.clientX - rect.left
      const my = event.clientY - rect.top
      const cur = cameraRef.current

      if (event.ctrlKey || event.metaKey) {
        const factor = Math.exp(-event.deltaY * 0.0028)
        const nextZoom = clamp(cur.zoom * factor, 0.45, 1.85)
        const worldX = (mx - cur.x) / cur.zoom
        const worldY = (my - cur.y) / cur.zoom
        setCamera({
          zoom: nextZoom,
          x: mx - worldX * nextZoom,
          y: my - worldY * nextZoom,
        })
      } else {
        setCamera({
          ...cur,
          x: cur.x - event.deltaX,
          y: cur.y - event.deltaY,
        })
      }
    }
    vp.addEventListener('wheel', onWheel, { passive: false })
    return () => vp.removeEventListener('wheel', onWheel)
  }, [])

  const onBackgroundPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const target = event.target as HTMLElement
    if (target.closest('[data-node-id]')) return
    panStateRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      camX: cameraRef.current.x,
      camY: cameraRef.current.y,
    }
    setPanning(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current) {
      const ds = dragStateRef.current
      const dx = event.clientX - ds.startX
      const dy = event.clientY - ds.startY
      if (!ds.moved && Math.hypot(dx, dy) > 5) ds.moved = true
      if (ds.moved) {
        const nextX = ds.nodeX + dx / cameraRef.current.zoom
        const nextY = ds.nodeY + dy / cameraRef.current.zoom
        setOverrides((prev) => ({ ...prev, [ds.id]: { x: nextX, y: nextY } }))
        onNodeMove?.(ds.id, nextX, nextY)
        onCanvasDragState?.(ds.id, nextX, nextY)
      }
      return
    }
    if (panStateRef.current) {
      const ps = panStateRef.current
      const nextCam = {
        x: ps.camX + (event.clientX - ps.startX),
        y: ps.camY + (event.clientY - ps.startY),
        zoom: cameraRef.current.zoom,
      }
      cameraRef.current = nextCam
      applyCameraToDom(nextCam)
    }
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current) {
      const ds = dragStateRef.current
      dragStateRef.current = null
      setDraggingNodeId(null)
      onCanvasDragState?.(null, 0, 0)
      if (ds.moved) {
        const dx = (event.clientX - ds.startX) / cameraRef.current.zoom
        const dy = (event.clientY - ds.startY) / cameraRef.current.zoom
        const finalX = ds.nodeX + dx
        const finalY = ds.nodeY + dy
        onNodeDrop?.(ds.id, finalX, finalY, ds.el)
        // Suppress trailing click event on moved draggable nodes
        const suppress = (clickEv: MouseEvent) => {
          clickEv.stopPropagation()
          clickEv.preventDefault()
        }
        ds.el.addEventListener('click', suppress, { once: true, capture: true })
        window.setTimeout(() => ds.el.removeEventListener('click', suppress, { capture: true }), 80)
      }
      return
    }
    if (panStateRef.current) {
      panStateRef.current = null
      setCamera(cameraRef.current)
      setPanning(false)
    }
  }

  const startNodeDrag = (
    event: React.PointerEvent<HTMLDivElement>,
    node: PositionedNode,
    curX: number,
    curY: number,
  ) => {
    if (!node.draggable || event.button !== 0) return
    const target = event.target as HTMLElement
    if (target.closest('a')) return
    dragStateRef.current = {
      id: node.id,
      el: event.currentTarget,
      startX: event.clientX,
      startY: event.clientY,
      nodeX: curX,
      nodeY: curY,
      moved: false,
    }
    setDraggingNodeId(node.id)
    // Do NOT call setPointerCapture on pointerdown — that swallows native clicks on inner buttons.
  }

  const nodeCoords = useMemo(() => {
    const coords: Record<string, { x: number; y: number }> = {}
    for (const n of nodes) {
      const ov = overrides[n.id]
      coords[n.id] = { x: ov ? ov.x : n.x, y: ov ? ov.y : n.y }
    }
    return coords
  }, [nodes, overrides])

  const positionsKey = nodes
    .map((n) => {
      const c = nodeCoords[n.id]
      return `${n.id}:${Math.round(c.x)},${Math.round(c.y)}`
    })
    .join('|')

  const dotStep = Math.max(18, Math.round(28 * camera.zoom))

  return (
    <div
      ref={viewportRef}
      onPointerDown={onBackgroundPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`atelier-dot-grid relative h-[100dvh] w-full overflow-hidden select-none bg-[var(--bg-canvas)] ${
        panning || draggingNodeId ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        backgroundSize: `${dotStep}px ${dotStep}px`,
        backgroundPosition: `${Math.round(camera.x)}px ${Math.round(camera.y)}px`,
      }}
    >
      <div
        ref={worldRef}
        className="absolute left-0 top-0 h-0 w-0 origin-top-left"
        style={{
          transform: `translate3d(${Math.round(camera.x)}px, ${Math.round(camera.y)}px, 0) scale(${camera.zoom})`,
        }}
      >
        <CanvasEdges
          worldRef={worldRef}
          edges={edges}
          nodeCoords={nodeCoords}
          positionsKey={positionsKey}
        />

        {nodes.map((node) => {
          const ov = overrides[node.id]
          const x = ov ? ov.x : node.x
          const y = ov ? ov.y : node.y
          const isDragging = draggingNodeId === node.id
          return (
            <div
              key={node.id}
              data-node-id={node.id}
              onPointerDown={(event) => startNodeDrag(event, node, x, y)}
              className={`absolute left-0 top-0 ${
                node.draggable ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
              }`}
              style={{
                transform: `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)${
                  node.tilt ? ` rotate(${node.tilt}deg)` : ''
                }`,
                zIndex: isDragging ? 40 : (node.zIndex ?? 1),
              }}
            >
              {node.content}
            </div>
          )
        })}
      </div>

      {/* Subtle bottom-left zoom / reset controls */}
      <div className="floating-chrome fixed bottom-4 left-4 z-40 hidden items-center gap-0.5 rounded-[10px] border border-[var(--hairline-strong)] p-1 shadow-[0_8px_28px_rgba(11,18,30,0.08)] md:bottom-5 md:left-5 md:flex">
        <button
          type="button"
          onClick={() =>
            setCamera((prev) => ({ ...prev, zoom: clamp(prev.zoom / 1.15, 0.45, 1.85) }))
          }
          aria-label="Zoom out"
          className="press-target flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="min-w-[44px] text-center font-mono text-[11px] tabular-nums text-[var(--ink-secondary)]">
          {Math.round(camera.zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() =>
            setCamera((prev) => ({ ...prev, zoom: clamp(prev.zoom * 1.15, 0.45, 1.85) }))
          }
          aria-label="Zoom in"
          className="press-target flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            setOverrides({})
            fitView()
          }}
          aria-label="Reset canvas view"
          title="Reset view (0)"
          className="press-target flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
