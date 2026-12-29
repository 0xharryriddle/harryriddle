'use client'

import { memo, useEffect, useState } from 'react'
import type { CanvasEdgeData } from './types'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

const SIDE_NORMALS = {
  top: [0, -1],
  right: [1, 0],
  bottom: [0, 1],
  left: [-1, 0],
} as const

function anchorPoint(rect: Rect, side: keyof typeof SIDE_NORMALS): [number, number] {
  switch (side) {
    case 'top':
      return [rect.x + rect.w / 2, rect.y]
    case 'right':
      return [rect.x + rect.w, rect.y + rect.h / 2]
    case 'bottom':
      return [rect.x + rect.w / 2, rect.y + rect.h]
    case 'left':
      return [rect.x, rect.y + rect.h / 2]
  }
}

function arrowPath(tip: [number, number], dir: [number, number], size = 12): string {
  const [tx, ty] = tip
  const [dx, dy] = dir
  const px = -dy
  const py = dx
  const bx = tx + dx * size
  const by = ty + dy * size
  const wx = px * size * 0.48
  const wy = py * size * 0.48
  return `M${Math.round(bx + wx)} ${Math.round(by + wy)} L${Math.round(tx)} ${Math.round(ty)} L${Math.round(bx - wx)} ${Math.round(by - wy)}`
}

export const CanvasEdges = memo(function CanvasEdges({
  worldRef,
  edges,
  nodeCoords,
  positionsKey,
}: {
  worldRef: React.RefObject<HTMLDivElement | null>
  edges: CanvasEdgeData[]
  nodeCoords: Record<string, { x: number; y: number }>
  positionsKey: string
}) {
  const [rects, setRects] = useState<Record<string, Rect>>({})

  useEffect(() => {
    void positionsKey
    const root = worldRef.current
    if (!root || edges.length === 0) return

    const measure = () => {
      const ids = new Set(edges.flatMap((e) => [e.fromNode, e.toNode]))
      const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-node-id]'))
      const next: Record<string, Rect> = {}
      for (const el of nodes) {
        const id = el.dataset.nodeId
        if (!id || !ids.has(id)) continue
        const coord = nodeCoords[id]
        next[id] = {
          x: coord ? coord.x : 0,
          y: coord ? coord.y : 0,
          w: el.offsetWidth,
          h: el.offsetHeight,
        }
      }
      setRects(next)
    }

    const frame = window.requestAnimationFrame(measure)
    const ro = new ResizeObserver(measure)
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-node-id]'))
    for (const el of nodes) ro.observe(el)
    return () => {
      window.cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [worldRef, edges, nodeCoords, positionsKey])

  if (edges.length === 0) return null

  return (
    <svg
      aria-hidden="true"
      width={1}
      height={1}
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      style={{ zIndex: 0 }}
    >
      {edges.map((edge) => {
        const from = rects[edge.fromNode]
        const to = rects[edge.toNode]
        if (!from || !to) return null

        const dx = to.x + to.w / 2 - (from.x + from.w / 2)
        const dy = to.y + to.h / 2 - (from.y + from.h / 2)
        const [autoFrom, autoTo] =
          Math.abs(dx) > Math.abs(dy)
            ? dx > 0
              ? (['right', 'left'] as const)
              : (['left', 'right'] as const)
            : dy > 0
              ? (['bottom', 'top'] as const)
              : (['top', 'bottom'] as const)

        const fromSide = edge.fromSide ?? autoFrom
        const toSide = edge.toSide ?? autoTo
        const [fnx, fny] = SIDE_NORMALS[fromSide]
        const [tnx, tny] = SIDE_NORMALS[toSide]

        const p0 = anchorPoint(from, fromSide)
        const p3 = anchorPoint(to, toSide)
        const s: [number, number] = [p0[0] + fnx * 12, p0[1] + fny * 12]
        const e: [number, number] = [p3[0] + tnx * 12, p3[1] + tny * 12]
        const bend = Math.min(180, Math.max(40, Math.hypot(e[0] - s[0], e[1] - s[1]) * 0.4))
        const c1: [number, number] = [s[0] + fnx * bend, s[1] + fny * bend]
        const c2: [number, number] = [e[0] + tnx * bend, e[1] + tny * bend]
        const midX = (s[0] + 3 * c1[0] + 3 * c2[0] + e[0]) / 8
        const midY = (s[1] + 3 * c1[1] + 3 * c2[1] + e[1]) / 8

        const stroke = edge.color ?? 'var(--ink-muted)'
        const d = `M${Math.round(s[0])} ${Math.round(s[1])} C${Math.round(c1[0])} ${Math.round(c1[1])} ${Math.round(c2[0])} ${Math.round(c2[1])} ${Math.round(e[0])} ${Math.round(e[1])}`

        return (
          <g key={edge.id} opacity={0.72}>
            <path
              d={d}
              fill="none"
              stroke={stroke}
              strokeWidth={1.75}
              strokeDasharray={edge.toEnd === 'none' ? '4 5' : undefined}
              strokeLinecap="round"
            />
            {edge.toEnd !== 'none' ? (
              <path
                d={arrowPath(e, [tnx, tny], 11)}
                fill="none"
                stroke={stroke}
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            {edge.fromEnd === 'arrow' ? (
              <path
                d={arrowPath(s, [fnx, fny], 11)}
                fill="none"
                stroke={stroke}
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            {edge.label ? (
              <text
                x={Math.round(midX)}
                y={Math.round(midY)}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="var(--ink-secondary)"
                stroke="var(--bg-canvas)"
                strokeWidth={6}
                strokeLinejoin="round"
                style={{
                  paintOrder: 'stroke',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono), monospace',
                }}
              >
                {edge.label}
              </text>
            ) : null}
          </g>
        )
      })}
    </svg>
  )
})
