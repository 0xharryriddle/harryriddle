'use client'

import { useEffect, useRef } from 'react'
import {
  createGardenEngine,
  GARDEN_BG_HEX,
  GARDEN_PALETTES,
  type GardenEngine,
  type GardenItem,
  type GardenLighting,
} from '@/garden'

interface GardenFieldProps {
  items: GardenItem[]
  lighting: GardenLighting
  seed: number
  activeIndex: number
  onHoverChange: (index: number, source: 'canvas') => void
  onSelectIndex: (index: number) => void
  onActivityChange: (text: string) => void
}

const FRAME_MS = 1000 / 30

export function GardenField({
  items,
  lighting,
  seed,
  activeIndex,
  onHoverChange,
  onSelectIndex,
  onActivityChange,
}: GardenFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)

  const engineRef = useRef<GardenEngine | null>(null)
  const imageDataRef = useRef<ImageData | null>(null)
  const scaleRef = useRef(2)
  const timeRef = useRef(0)
  const itemsRef = useRef(items)
  itemsRef.current = items
  const lightingRef = useRef(lighting)
  lightingRef.current = lighting
  const activeIdxRef = useRef(activeIndex)
  activeIdxRef.current = activeIndex
  const callbacksRef = useRef({ onHoverChange, onSelectIndex, onActivityChange })
  callbacksRef.current = { onHoverChange, onSelectIndex, onActivityChange }
  const lastActivityRef = useRef('')

  const drawFrameRef = useRef<() => void>(() => {})

  const itemsKey = items.map((item) => item.id).join('|')
  useEffect(() => {
    void itemsKey
    const container = containerRef.current
    const canvas = canvasRef.current
    const label = labelRef.current
    if (!container || !canvas || !label) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lastTick = 0
    let lastFrame = 0
    let rafId = 0
    let isVisible = true
    let pointerPos: { x: number; y: number } | null = null
    let lastCanvasHit = -1

    const updateLabel = () => {
      const eng = engineRef.current
      const idx = activeIdxRef.current
      if (!eng || idx < 0 || idx >= itemsRef.current.length) {
        label.style.visibility = 'hidden'
        return
      }
      const head = eng.headOf(idx)
      if (!head) {
        label.style.visibility = 'hidden'
        return
      }
      const item = itemsRef.current[idx]
      label.textContent = item.metric ? `${item.title} · ${item.metric}` : item.title
      const lw = label.offsetWidth || 120
      const lh = label.offsetHeight || 26
      const s = scaleRef.current
      const rawX = head.x * s - lw / 2
      const clampedX = Math.max(8, Math.min(container.clientWidth - lw - 8, rawX))
      const aboveY = head.top * s - lh - 10
      const clampedY =
        aboveY < 8 ? Math.min(container.clientHeight - lh - 8, head.y * s + 12) : aboveY
      label.style.transform = `translate(${Math.round(clampedX)}px, ${Math.round(clampedY)}px)`
      label.style.visibility = 'visible'
    }

    const drawFrame = () => {
      const eng = engineRef.current
      const img = imageDataRef.current
      if (!eng || !img) return
      const palette = GARDEN_PALETTES[lightingRef.current]
      eng.render(
        reducedMotion ? eng.duration + 1 : timeRef.current,
        !reducedMotion,
        activeIdxRef.current,
        palette,
      )
      const dst = new Uint32Array(img.data.buffer)
      dst.set(eng.pixels)
      ctx.putImageData(img, 0, 0)
      if (pointerPos) {
        const px = pointerPos.x / scaleRef.current
        const py = pointerPos.y / scaleRef.current
        const hit = eng.specimenAt(px, py)
        const onActor = hit < 0 && eng.isActorAt(px, py)
        container.style.cursor = hit >= 0 || onActor ? 'pointer' : 'crosshair'
        if (hit !== lastCanvasHit) {
          lastCanvasHit = hit
          callbacksRef.current.onHoverChange(hit, 'canvas')
        }
      }
      const act = eng.getActivityText()
      if (act !== lastActivityRef.current) {
        lastActivityRef.current = act
        callbacksRef.current.onActivityChange(act)
      }
      updateLabel()
    }
    drawFrameRef.current = drawFrame

    const rebuild = () => {
      const rect = container.getBoundingClientRect()
      if (rect.width < 20 || rect.height < 20) return
      let scale = 2
      while ((rect.width / scale) * (rect.height / scale) > 520_000) scale++
      scaleRef.current = scale
      const bufW = Math.ceil(rect.width / scale)
      const bufH = Math.ceil(rect.height / scale)
      const prev = engineRef.current
      if (prev && prev.width === bufW && prev.height === bufH) return

      const eng = createGardenEngine(bufW, bufH, itemsRef.current, seed)
      engineRef.current = eng
      imageDataRef.current = new ImageData(eng.width, eng.height)
      canvas.width = eng.width
      canvas.height = eng.height
      canvas.style.width = `${eng.width * scale}px`
      canvas.style.height = `${eng.height * scale}px`
      timeRef.current = reducedMotion ? eng.duration + 1 : 0
      drawFrame()
    }

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick)
      if (now - lastFrame < FRAME_MS - 2) return
      const dt = Math.min((now - (lastTick || now)) / 1000, 0.1)
      timeRef.current += dt
      lastTick = now
      lastFrame = now
      drawFrame()
    }

    const syncLoop = () => {
      const shouldRun = !reducedMotion && isVisible && !document.hidden
      if (shouldRun && !rafId) {
        lastTick = 0
        rafId = window.requestAnimationFrame(tick)
      } else if (!shouldRun && rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const ro = new ResizeObserver(rebuild)
    ro.observe(container)
    rebuild()

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting)
        syncLoop()
      },
      { threshold: 0 },
    )
    io.observe(container)
    document.addEventListener('visibilitychange', syncLoop)
    syncLoop()

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const rect = container.getBoundingClientRect()
      pointerPos = { x: event.clientX - rect.left, y: event.clientY - rect.top }
      const eng = engineRef.current
      if (!eng) return
      const px = pointerPos.x / scaleRef.current
      const py = pointerPos.y / scaleRef.current
      const hit = eng.specimenAt(px, py)
      const onActor = hit < 0 && eng.isActorAt(px, py)
      container.style.cursor = hit >= 0 || onActor ? 'pointer' : 'crosshair'
      if (hit !== lastCanvasHit) {
        lastCanvasHit = hit
        callbacksRef.current.onHoverChange(hit, 'canvas')
      }
    }

    const onPointerLeave = () => {
      pointerPos = null
      container.style.cursor = 'crosshair'
      if (lastCanvasHit >= 0) {
        lastCanvasHit = -1
        callbacksRef.current.onHoverChange(-1, 'canvas')
      }
    }

    const onClick = (event: MouseEvent) => {
      const eng = engineRef.current
      if (!eng) return
      const rect = container.getBoundingClientRect()
      const px = (event.clientX - rect.left) / scaleRef.current
      const py = (event.clientY - rect.top) / scaleRef.current
      const res = eng.interactAt(px, py, reducedMotion ? eng.duration + 1 : timeRef.current)
      if (res.type === 'specimen') {
        callbacksRef.current.onSelectIndex(res.index)
      } else {
        callbacksRef.current.onActivityChange(res.message)
        drawFrame()
      }
    }

    container.addEventListener('pointermove', onPointerMove, { passive: true })
    container.addEventListener('pointerleave', onPointerLeave)
    container.addEventListener('click', onClick)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', syncLoop)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
      container.removeEventListener('click', onClick)
      engineRef.current = null
      imageDataRef.current = null
    }
  }, [itemsKey, seed])

  useEffect(() => {
    void lighting
    void activeIndex
    drawFrameRef.current()
  }, [lighting, activeIndex])

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Interactive pixel-buffer botanical robotics garden on blank archival paper featuring swaying project blooms (VietQuant, Tread-Quant easel with moss-capped tuning robot, LatticeBridge coin lotus, hermes-pmxt servo sprout, Santa 2026 laurel, and manuscript folios), large moss-harmonized humanoid, Mars rover, and quadruped robot dog companions, a walking keeper figure watering sprouts, ground BTC, ETH, and SOL coins, and wind-drifting banknotes. Hover to spotlight, click a bloom to open, click robots to greet, or click empty paper to plant."
      aria-describedby="garden-canvas-help"
      className="relative h-full w-full touch-manipulation select-none overflow-hidden"
      style={{
        backgroundColor: GARDEN_BG_HEX[lighting],
        cursor: 'crosshair',
      }}
    >
      <canvas ref={canvasRef} className="block" style={{ imageRendering: 'pixelated' }} />
      <p id="garden-canvas-help" className="sr-only">
        The canvas is decorative for pointer users. Use the Garden index to navigate every planted
        item with a keyboard.
      </p>
      <div
        ref={labelRef}
        aria-hidden="true"
        className="garden-meadow-label"
        style={{ visibility: 'hidden' }}
      />
    </div>
  )
}
