'use client'

import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CanvasEdges } from './canvas-edges'
import type { CanvasEdgeData } from './types'

export interface PositionedNode {
  id: string
  x: number
  y: number
  width?: number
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
  onNodeDrop?: (
    nodeId: string,
    worldX: number,
    worldY: number,
    el: HTMLElement | null,
    dropTarget?: Element | null,
  ) => void | boolean
  onCanvasDragState?: (
    nodeId: string | null,
    worldX: number,
    worldY: number,
    dropTarget?: Element | null,
  ) => void
  wheelAxis?: 'horizontal'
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
  wheelAxis,
}: InfiniteCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)

  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 })
  const [panning, setPanning] = useState(false)
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null)
  const [overrides, setOverrides] = useState<Record<string, { x: number; y: number }>>({})

  const cameraRef = useRef(camera)
  cameraRef.current = camera
  const panStateRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    camX: number
    camY: number
  } | null>(null)
  const dragStateRef = useRef<{
    id: string
    el: HTMLElement
    startX: number
    startY: number
    pointerId: number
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

  const { x, y, width, height } = contentBounds
  const horizontal = wheelAxis === 'horizontal'
  const [viewportWidth, setViewportWidth] = useState(0)
  const storyStart = 36 - x * camera.zoom
  const storyEnd = viewportWidth - 36 - (x + width) * camera.zoom
  const atStart = camera.x >= storyStart - 1 || storyEnd >= storyStart
  const atEnd = camera.x <= storyEnd + 1 || storyEnd >= storyStart

  const fitView = useCallback(() => {
    const vp = viewportRef.current
    if (!vp) return
    const vw = vp.clientWidth
    const vh = vp.clientHeight
    if (!vw || !vh) return
    setViewportWidth(vw)
    // Keep the chronicle at reading scale, starting from the introduction.
    const zoom = Math.min(horizontal ? 1 : (vw - 56) / width, (vh - 96) / height, 1.04)
    setCamera({
      x: (horizontal ? Math.max(36, (vw - width * zoom) / 2) : (vw - width * zoom) / 2) - x * zoom,
      y: (vh - 68 - height * zoom) / 2 - y * zoom,
      zoom,
    })
  }, [height, horizontal, width, x, y])

  const resetView = useCallback(() => {
    setOverrides({})
    fitView()
  }, [fitView])

  const panBy = useCallback((dx: number, dy: number) => {
    setCamera((prev) => {
      let nextX = prev.x - dx
      if (horizontal) {
        const start = 36 - x * prev.zoom
        const end = viewportWidth - 36 - (x + width) * prev.zoom
        nextX = end < start ? clamp(nextX, end, start) : (start + end) / 2
      }
      return { ...prev, x: nextX, y: prev.y - dy }
    })
  }, [horizontal, viewportWidth, width, x])

  const stepStory = useCallback((direction: number) => {
    panBy(direction * 384 * cameraRef.current.zoom, 0)
  }, [panBy])

  const zoomAround = useCallback((factor: number, center?: { x: number; y: number }) => {
    const vp = viewportRef.current
    if (!vp) return
    const mx = center?.x ?? vp.clientWidth / 2
    const my = center?.y ?? vp.clientHeight / 2
    setCamera((prev) => {
      const zoom = clamp(prev.zoom * factor, 0.45, 1.85)
      const ratio = zoom / prev.zoom
      return { zoom, x: mx - (mx - prev.x) * ratio, y: my - (my - prev.y) * ratio }
    })
  }, [])

  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return
    const ro = new ResizeObserver(fitView)
    ro.observe(vp)
    return () => ro.disconnect()
  }, [fitView])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey ||
        target?.closest('input, textarea, select, [contenteditable="true"]') ||
        document.querySelector('dialog[open], [aria-modal="true"]') ||
        panStateRef.current || dragStateRef.current
      ) return
      switch (event.key) {
        case '0': resetView(); break
        case '=':
        case '+': zoomAround(1.15); break
        case '-': zoomAround(1 / 1.15); break
        case 'ArrowLeft': horizontal ? stepStory(-1) : panBy(-90, 0); break
        case 'ArrowRight': horizontal ? stepStory(1) : panBy(90, 0); break
        case 'ArrowUp': panBy(0, -90); break
        case 'ArrowDown': panBy(0, 90); break
        default: return
      }
      event.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [horizontal, panBy, resetView, stepStory, zoomAround])

  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return
    const onWheel = (event: WheelEvent) => {
      if ((event.target as Element).closest('[data-canvas-control]')) return
      event.preventDefault()
      if (panStateRef.current || dragStateRef.current) return
      if (event.ctrlKey || event.metaKey) {
        const rect = vp.getBoundingClientRect()
        zoomAround(Math.exp(-event.deltaY * 0.0028), {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        })
        return
      }
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? vp.clientHeight : 1
      const dx = event.deltaX * unit
      const dy = event.deltaY * unit
      if (horizontal) panBy(Math.abs(dx) > Math.abs(dy) ? dx : dy, 0)
      else panBy(dx, dy)
    }
    vp.addEventListener('wheel', onWheel, { passive: false })
    return () => vp.removeEventListener('wheel', onWheel)
  }, [horizontal, panBy, zoomAround])

  const onBackgroundPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || dragStateRef.current || panStateRef.current) return
    const target = event.target as HTMLElement
    if (target.closest('[data-node-id], [data-canvas-control]')) return
    panStateRef.current = {
      pointerId: event.pointerId,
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
      if (event.pointerId !== ds.pointerId) return
      const dx = event.clientX - ds.startX
      const dy = event.clientY - ds.startY
      if (!ds.moved && Math.hypot(dx, dy) > 5) {
        ds.moved = true
        setDraggingNodeId(ds.id)
        // Capture on the viewport only after the threshold so a tap still activates its button.
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      if (ds.moved) {
        const nextX = ds.nodeX + dx / cameraRef.current.zoom
        const nextY = ds.nodeY + dy / cameraRef.current.zoom
        setOverrides((prev) => ({ ...prev, [ds.id]: { x: nextX, y: nextY } }))
        onNodeMove?.(ds.id, nextX, nextY)
        onCanvasDragState?.(
          ds.id,
          nextX,
          nextY,
          document.elementFromPoint(event.clientX, event.clientY),
        )
      }
      return
    }
    if (panStateRef.current) {
      const ps = panStateRef.current
      if (event.pointerId !== ps.pointerId) return
      const nextCam = {
        x: ps.camX + (event.clientX - ps.startX),
        y: ps.camY + (event.clientY - ps.startY),
        zoom: cameraRef.current.zoom,
      }
      cameraRef.current = nextCam
      applyCameraToDom(nextCam)
    }
  }

  const finishGesture = (event: React.PointerEvent<HTMLDivElement>, canceled = false) => {
    const drag = dragStateRef.current
    if (drag?.pointerId === event.pointerId) {
      dragStateRef.current = null
      if (!drag.moved) return
      setDraggingNodeId(null)
      onCanvasDragState?.(null, 0, 0)
      const finalX = drag.nodeX + (event.clientX - drag.startX) / cameraRef.current.zoom
      const finalY = drag.nodeY + (event.clientY - drag.startY) / cameraRef.current.zoom
      const returnToSlot = !canceled && onNodeDrop?.(
        drag.id, finalX, finalY, drag.el,
        document.elementFromPoint(event.clientX, event.clientY),
      )
      setOverrides((prev) => {
        const next = { ...prev }
        if (returnToSlot) delete next[drag.id]
        else if (canceled) next[drag.id] = { x: drag.nodeX, y: drag.nodeY }
        else next[drag.id] = { x: finalX, y: finalY }
        return next
      })
    } else if (panStateRef.current?.pointerId === event.pointerId) {
      const pan = panStateRef.current
      panStateRef.current = null
      if (canceled) {
        cameraRef.current = { ...cameraRef.current, x: pan.camX, y: pan.camY }
        applyCameraToDom(cameraRef.current)
      }
      setCamera(cameraRef.current)
      setPanning(false)
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const startNodeDrag = (
    event: React.PointerEvent<HTMLDivElement>,
    node: PositionedNode,
    curX: number,
    curY: number,
  ) => {
    if (!node.draggable || event.button !== 0 || dragStateRef.current || panStateRef.current) return
    const target = event.target as HTMLElement
    if (target.closest('a, input, textarea, select, [data-canvas-control]')) return
    dragStateRef.current = {
      id: node.id,
      el: event.currentTarget,
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId,
      nodeX: curX,
      nodeY: curY,
      moved: false,
    }
  }

  const nodeCoords = useMemo(() => {
    const coords: Record<string, { x: number; y: number }> = {}
    for (const n of nodes) {
      const ov = overrides[n.id]
      coords[n.id] = { x: ov ? ov.x : n.x, y: ov ? ov.y : n.y }
    }
    return coords
  }, [nodes, overrides])

  const controlClass = 'press-target flex h-11 w-11 items-center justify-center rounded-[7px] text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)] disabled:opacity-40'

  const dotStep = Math.max(18, Math.round(28 * camera.zoom))

  return (
    <div
      ref={viewportRef}
      onPointerDown={onBackgroundPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => finishGesture(event)}
      onPointerCancel={(event) => finishGesture(event, true)}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) finishGesture(event, true)
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) finishGesture(event, true)
      }}
      onDragStart={(event) => event.preventDefault()}
      className={`atelier-dot-grid relative h-[100dvh] w-full touch-pinch-zoom select-none overflow-clip bg-[var(--bg-canvas)] ${
        panning || draggingNodeId ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        backgroundSize: `${dotStep}px ${dotStep}px`,
        backgroundPosition: `${Math.round(camera.x)}px ${Math.round(camera.y)}px`,
      }}
    >
      <div
        ref={worldRef}
        onFocus={(event) => {
          const vp = viewportRef.current
          if (!vp || !event.target.matches(':focus-visible')) return
          const rect = event.target.getBoundingClientRect()
          const dx = rect.left < 16 ? rect.left - 16 : Math.max(0, rect.right + 16 - vp.clientWidth)
          const dy = rect.top < 16 ? rect.top - 16 : Math.max(0, rect.bottom + 90 - vp.clientHeight)
          if (dx || dy) panBy(dx, dy)
        }}
        className="absolute left-0 top-0 h-0 w-0 origin-top-left"
        style={{
          transform: `translate3d(${Math.round(camera.x)}px, ${Math.round(camera.y)}px, 0) scale(${camera.zoom})`,
        }}
      >
        <CanvasEdges worldRef={worldRef} edges={edges} nodeCoords={nodeCoords} />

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
                width: node.width,
                zIndex: isDragging ? 40 : (node.zIndex ?? 1),
                pointerEvents: isDragging ? 'none' : undefined,
              }}
            >
              {node.content}
            </div>
          )
        })}
      </div>

      <div
        data-canvas-control
        role="group"
        aria-label="Canvas controls"
        className="floating-chrome fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-5 z-40 flex cursor-auto items-center rounded-[10px] border border-[var(--hairline-strong)] p-1 shadow-[0_8px_28px_rgba(11,18,30,0.08)]"
      >
        {horizontal ? (
          <>
            <button
              type="button"
              onClick={() => stepStory(-1)}
              aria-label="Previous story act"
              disabled={atStart}
              className={controlClass}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepStory(1)}
              aria-label="Next story act"
              disabled={atEnd}
              className={controlClass}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-[var(--hairline-strong)]" />
          </>
        ) : null}
        <button
          type="button"
          onClick={() => zoomAround(1 / 1.15)}
          aria-label="Zoom out"
          aria-keyshortcuts="-"
          className={controlClass}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="min-w-[48px] text-center font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
          {Math.round(camera.zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomAround(1.15)}
          aria-label="Zoom in"
          aria-keyshortcuts="+"
          className={controlClass}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Reset canvas view"
          aria-keyshortcuts="0"
          title="Reset view (0)"
          className={controlClass}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
