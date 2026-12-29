import type { FloatingBill, GardenSpecimen, GardenThemePalette, PixelPlotter } from './types'

function easeOutQuad(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t
  return 1 - (1 - c) * (1 - c)
}

function drawLeafSprout(
  plotter: PixelPlotter,
  bx: number,
  by: number,
  baseY: number,
  sway: number,
  palette: GardenThemePalette,
) {
  plotter.putPixel(bx, by - 1, palette.stem[1], baseY)
  plotter.putPixel(bx + sway, by - 2, palette.stem[2], baseY)
  plotter.putPixel(bx - 1 + sway, by - 3, palette.leaf[2], baseY)
  plotter.putPixel(bx - 2 + sway, by - 3, palette.leaf[3], baseY)
  plotter.putPixel(bx + 1 + sway, by - 3, palette.leaf[1], baseY)
  plotter.putPixel(bx + 2 + sway, by - 4, palette.leaf[3], baseY)
}

function drawMiniChart(
  plotter: PixelPlotter,
  left: number,
  top: number,
  w: number,
  h: number,
  baseY: number,
  timeSec: number,
  phase: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
  tuneRight: boolean,
) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const edge = dx === 0 || dx === w - 1 || dy === 0 || dy === h - 1
      const grid = !edge && (dy % 3 === 0 || dx % 4 === 0)
      const col = edge ? palette.chart[0] : grid ? palette.chart[2] : palette.chart[1]
      plotter.putPixel(left + dx, top + dy, col, baseY)
    }
  }
  const innerBottom = top + h - 2
  const innerH = Math.max(3, h - 4)
  const bars = Math.max(3, Math.floor((w - 3) / 3))
  for (let i = 0; i < bars; i++) {
    const bx = left + 2 + i * 3
    if (bx + 1 >= left + w - 1) break
    const isLast = i === bars - 1
    const baseTrend = 0.22 + (i / Math.max(1, bars - 1)) * 0.56
    const wave = windEnabled
      ? Math.sin(timeSec * (isLast && tuneRight ? 3.5 : 1.5) + phase + i * 1.1) *
        (isLast && tuneRight ? 0.26 : 0.12)
      : 0
    const level = Math.max(0.18, Math.min(0.92, baseTrend + wave))
    const up = i % 3 !== 1 || (isLast && wave > -0.05)
    const barCol = up ? palette.chart[3] : palette.chart[4]
    const barH = Math.max(2, Math.round(innerH * (0.28 + level * 0.58)))
    const barTop = Math.max(top + 2, innerBottom - barH + 1)
    plotter.putPixel(bx, Math.max(top + 2, barTop - 1), barCol, baseY)
    for (let y = barTop; y <= innerBottom; y++) {
      plotter.putPixel(bx, y, barCol, baseY)
      if (bx + 1 < left + w - 1) plotter.putPixel(bx + 1, y, barCol, baseY)
    }
  }
  // Tiny status indicator dot
  const lit = !windEnabled || Math.sin(timeSec * 2.8 + phase) > -0.2
  plotter.putPixel(left + w - 2, top + 1, lit ? palette.chart[3] : palette.chart[2], baseY)
}

/**
 * VietQuant bloom: tall swaying leafy stem bearing a fluttering mint-sage
 * archival treasury banknote blossom, with a compact quant chart tablet nested
 * cleanly inside its root tuft.
 */
export function drawQuantBloom(
  plotter: PixelPlotter,
  s: GardenSpecimen,
  hx: number,
  hy: number,
  bloom: number,
  detail: number,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
): number {
  const p = easeOutQuad(bloom)
  const halfW = Math.max(3, Math.round((3 + 6.2 * p) * detail))
  const halfH = Math.max(2, Math.round((2 + 3.6 * p) * detail))
  const cy = hy - halfH - 1
  const flutter = windEnabled ? Math.sin(timeSec * 2.3 + s.phase) : 0

  for (let dy = -halfH; dy <= halfH; dy++) {
    for (let dx = -halfW; dx <= halfW; dx++) {
      const waveY = Math.round(Math.sin((dx / Math.max(1, halfW)) * 2.0 + flutter * 0.85) * 0.9)
      const isOuter = Math.abs(dx) === halfW || Math.abs(dy) === halfH
      const isInner =
        (Math.abs(dx) === halfW - 1 && Math.abs(dy) <= halfH - 1) ||
        (Math.abs(dy) === halfH - 1 && Math.abs(dx) <= halfW - 1)
      const sealDist = Math.hypot(dx / 1.45, dy)
      let col: number
      if (isOuter) col = palette.bill[0]
      else if (sealDist <= Math.max(1.2, halfH * 0.56))
        col = sealDist < Math.max(0.7, halfH * 0.28) ? palette.billSeal[1] : palette.billSeal[0]
      else if (isInner) col = dx + dy < 0 ? palette.bill[4] : palette.bill[1]
      else col = (dx + dy) % 3 === 0 ? palette.bill[2] : palette.bill[3]
      plotter.putPixel(hx + dx, cy + dy + waveY, col, s.y)
    }
  }
  // Subtle cream specular corner
  if (p > 0.6) {
    plotter.putPixel(hx - halfW + 2, cy - halfH + 1, palette.bill[4], s.y)
    plotter.putPixel(hx - halfW + 3, cy - halfH + 1, palette.bill[4], s.y)
  }
  // Small dark-green candlestick tablet tucked at root base
  if (p > 0.5) {
    const tw = Math.max(11, Math.round(12 * detail))
    const th = Math.max(8, Math.round(8 * detail))
    const tx = Math.round(s.x - tw * 0.55)
    const ty = Math.round(s.y - th - 1)
    drawMiniChart(plotter, tx, ty, tw, th, s.y, timeSec, s.phase, windEnabled, palette, false)
  }
  return cy - halfH - 2
}

/**
 * Signature Tread-Quant living scene: cedar-framed vine-draped Quant Candlestick
 * Easel (left) + moss-capped sage-ceramic AI companion robot (right) reaching
 * left with a brass stylus to tap & tune the chart, popping golden pollen sparks.
 */
export function drawTreadBot(
  plotter: PixelPlotter,
  s: GardenSpecimen,
  bloom: number,
  detail: number,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
): number {
  const p = easeOutQuad(bloom)
  const sc = Math.max(0.85, Math.min(1.18, detail))
  const cw = Math.max(11, Math.round((8 + 9 * p) * sc))
  const ch = Math.max(8, Math.round((6 + 7 * p) * sc))
  const legH = Math.max(2, Math.round(5 * p * sc))
  const left = Math.round(s.x - cw * 0.78)
  const bottom = Math.round(s.y - legH)
  const top = bottom - ch + 1

  // Warm cedar easel legs
  for (let i = 0; i <= legH; i++) {
    plotter.putPixel(left + 2, s.y - i, palette.wood[0], s.y)
    plotter.putPixel(left + 3, s.y - i, palette.wood[1], s.y)
    plotter.putPixel(left + cw - 3, s.y - i, palette.wood[0], s.y)
    plotter.putPixel(left + cw - 4, s.y - i, palette.wood[1], s.y)
  }

  // Cedar outer border + dark-green candlestick screen
  drawMiniChart(plotter, left, top, cw, ch, s.y, timeSec, s.phase, windEnabled, palette, true)
  for (let dx = 0; dx < cw; dx++) {
    plotter.putPixel(left + dx, top, dx < cw / 2 ? palette.wood[2] : palette.wood[1], s.y)
    plotter.putPixel(left + dx, top + ch - 1, palette.wood[0], s.y)
  }
  for (let dy = 0; dy < ch; dy++) {
    plotter.putPixel(left, top + dy, palette.wood[2], s.y)
    plotter.putPixel(left + cw - 1, top + dy, palette.wood[0], s.y)
  }

  // Creeping emerald vine leaves along easel left corner
  if (p > 0.45) {
    plotter.putPixel(left - 1, top + 2, palette.leaf[1], s.y)
    plotter.putPixel(left - 1, top + 3, palette.leaf[2], s.y)
    plotter.putPixel(left - 2, top + 3, palette.leaf[3], s.y)
    plotter.putPixel(left - 1, top + 6, palette.leaf[0], s.y)
    plotter.putPixel(left - 1, top + 7, palette.leaf[3], s.y)
  }

  let minTop = top
  if (p > 0.35) {
    const rx = Math.round(left + cw + 5 * sc)
    const tap = windEnabled ? (Math.sin(timeSec * 3.5 + s.phase) > 0.2 ? 1 : 0) : 0
    const blink = windEnabled && Math.sin(timeSec * 0.95 + s.phase * 2.1) > 0.95

    // Cedar stool beneath companion bot
    plotter.putPixel(rx - 2, s.y, palette.wood[0], s.y)
    plotter.putPixel(rx + 2, s.y, palette.wood[0], s.y)
    for (let dx = -3; dx <= 3; dx++) {
      plotter.putPixel(rx + dx, s.y - 2, dx < 0 ? palette.wood[2] : palette.wood[1], s.y)
    }

    // Sage-ivory ceramic torso
    for (let dy = -7; dy <= -3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const edge = Math.abs(dx) === 3 || dy === -7 || dy === -3
        const col = edge
          ? palette.ceramic[0]
          : dy === -5 && dx === 0
            ? palette.optic
            : dx < 0
              ? palette.ceramic[3]
              : palette.ceramic[2]
        plotter.putPixel(rx + dx, s.y + dy, col, s.y)
      }
    }

    // Brass stylus arm reaching left to tap the chart
    const ay = s.y - 6 - tap
    plotter.putPixel(rx - 4, ay, palette.terracotta[2], s.y)
    plotter.putPixel(rx - 5, ay - tap, palette.brass[2], s.y)
    plotter.putPixel(rx - 6, ay - tap, palette.sparkle, s.y)

    // Large rounded dome head with pine visor & blinking optic eyes
    const hBot = s.y - 8
    const hTop = hBot - 6
    for (let y = hTop; y <= hBot; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) === 4 && (y === hTop || y === hBot)) continue
        const edge = Math.abs(dx) === 4 || y === hTop || y === hBot
        const inVisor = Math.abs(dx) <= 3 && y >= hTop + 1 && y <= hBot - 1
        const col = edge
          ? palette.ceramic[0]
          : inVisor
            ? y === hTop + 1
              ? palette.visor[1]
              : palette.visor[0]
            : palette.ceramic[3]
        plotter.putPixel(rx + dx, y, col, s.y)
      }
    }
    // Eyes looking gently toward the chart
    plotter.putPixel(rx - 2, hTop + 4, palette.optic, s.y)
    plotter.putPixel(rx + 1, hTop + 4, palette.optic, s.y)
    if (!blink) {
      plotter.putPixel(rx - 2, hTop + 3, palette.optic, s.y)
      plotter.putPixel(rx + 1, hTop + 3, palette.optic, s.y)
    }

    // Living moss patch & tiny swaying emerald sprout on robot head
    const sway = windEnabled ? Math.round(Math.sin(timeSec * 1.9 + s.phase) * 0.5) : 0
    plotter.putPixel(rx - 2, hTop, palette.leaf[1], s.y)
    plotter.putPixel(rx - 1, hTop, palette.leaf[2], s.y)
    plotter.putPixel(rx, hTop, palette.leaf[3], s.y)
    drawLeafSprout(plotter, rx, hTop, s.y, sway, palette)
    minTop = Math.min(minTop, hTop - 4)

    // Rising golden pollen spark on tap
    if (p > 0.7 && (!windEnabled || Math.sin(timeSec * 3.5 + s.phase) > 0.35)) {
      const sx = left + cw - 3
      const sy = top - 3
      plotter.putPixel(sx, sy, palette.sparkle, s.y)
      plotter.putPixel(sx - 1, sy, palette.brass[3], s.y)
      plotter.putPixel(sx + 1, sy, palette.brass[3], s.y)
      plotter.putPixel(sx, sy - 1, palette.brass[3], s.y)
      minTop = Math.min(minTop, sy - 1)
    }
  }
  return minTop
}

/**
 * LatticeBridge / SAGE coin-lotus: tall swaying stem blossoming into a sculpted
 * 3D champagne-gold medallion with Prussian diamond rune cradled by pale petals.
 */
export function drawCoinLotus(
  plotter: PixelPlotter,
  s: GardenSpecimen,
  hx: number,
  hy: number,
  bloom: number,
  detail: number,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
): number {
  const p = easeOutQuad(bloom)
  const r = Math.max(2.6, (2.2 + 4.4 * p) * detail)
  const spin = windEnabled ? 0.8 + 0.2 * Math.cos(timeSec * 1.15 + s.phase) : 1
  const rx = r * spin
  const thick = Math.max(1, Math.round(1.6 * detail))
  const cy = hy - r - 0.5

  // Subtle pale lotus petal cradle beneath coin
  if (p > 0.4) {
    for (const side of [-1, 1] as const) {
      for (let i = 0; i <= 4; i++) {
        const px = hx + side * (r * 0.5 + i * 0.9)
        const py = cy + r * 0.55 - i * 0.55
        plotter.putPixel(px, py, i > 2 ? palette.lotusPetal[1] : palette.lotusPetal[0], s.y)
        plotter.putPixel(px, py + 1, palette.lotusPetal[0], s.y)
      }
    }
  }

  // Extruded coin side rim
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      if ((dx / rx) ** 2 + (dy / r) ** 2 <= 1.02) {
        plotter.putPixel(
          hx + dx + thick,
          cy + dy + 0.4,
          dy > 0.3 ? palette.coin[0] : palette.coin[1],
          s.y,
        )
      }
    }
  }

  // Front minted face with Prussian diamond rune
  const runeLim = Math.max(1.4, r * 0.54)
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      const nx = dx / rx
      const ny = dy / r
      const d2 = nx * nx + ny * ny
      if (d2 > 1.02) continue
      const light = -0.58 * nx - 0.72 * ny
      const isRim = d2 > 0.68
      const manhattan = Math.abs(dx / Math.max(0.55, spin)) + Math.abs(dy)
      let col: number
      if (isRim)
        col = light > 0.35 ? palette.coin[4] : light > -0.2 ? palette.coin[2] : palette.coin[0]
      else if (manhattan <= runeLim && Math.abs(manhattan - runeLim) < 1.25)
        col = dy < 0 ? palette.coinRune[1] : palette.coinRune[0]
      else if (manhattan < runeLim * 0.45) col = palette.coin[4]
      else col = light > 0.42 ? palette.coin[4] : light > 0 ? palette.coin[3] : palette.coin[2]
      plotter.putPixel(hx + dx, cy + dy, col, s.y)
    }
  }
  return Math.round(cy - r - 2)
}

/**
 * hermes-pmxt / appimagectl / Viettel bot-sprout: lush stem crowned by a warm
 * sage-ceramic & glazed-terracotta lantern-servo blossom with optic lens,
 * waving brass gripper petals, and swaying leaf-antenna.
 */
export function drawBotSprout(
  plotter: PixelPlotter,
  s: GardenSpecimen,
  hx: number,
  hy: number,
  bloom: number,
  detail: number,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
): number {
  const p = easeOutQuad(bloom)
  const hw = Math.max(2, Math.round((2 + 3.6 * p) * detail))
  const hh = Math.max(2, Math.round((2 + 3.3 * p) * detail))
  const cy = hy - hh - 0.5
  const wave = windEnabled ? Math.round(Math.sin(timeSec * 2.1 + s.phase)) : 0

  // Waving brass gripper petals
  if (p > 0.45) {
    plotter.putPixel(hx + hw + 1, cy, palette.terracotta[1], s.y)
    plotter.putPixel(hx + hw + 2, cy - 1 + wave, palette.brass[2], s.y)
    plotter.putPixel(hx + hw + 2, cy - 2 + wave, palette.brass[3], s.y)
    plotter.putPixel(hx - hw - 1, cy, palette.terracotta[1], s.y)
    plotter.putPixel(hx - hw - 2, cy - wave, palette.brass[2], s.y)
  }

  // Glazed terracotta calyx collar
  for (let dx = -hw + 1; dx <= hw - 1; dx++) {
    plotter.putPixel(hx + dx, cy + hh + 1, palette.terracotta[dx < 0 ? 2 : 1], s.y)
  }

  // Warm sage-ivory ceramic servo head
  for (let dy = -hh; dy <= hh; dy++) {
    for (let dx = -hw; dx <= hw; dx++) {
      if (Math.abs(dx) === hw && Math.abs(dy) === hh) continue
      const edge = Math.abs(dx) === hw || Math.abs(dy) === hh
      const light = -dx - dy
      const col = edge
        ? palette.ceramic[0]
        : light > hw * 0.5
          ? palette.ceramic[3]
          : light > -hw * 0.3
            ? palette.ceramic[2]
            : palette.ceramic[1]
      plotter.putPixel(hx + dx, cy + dy, col, s.y)
    }
  }

  // Circular pine-glass optic lens
  if (p > 0.5) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) === 1 && Math.abs(dy) === 1) continue
        const col =
          dx === 0 && dy === -1
            ? palette.optic
            : dx === 0 && dy === 0
              ? palette.chart[3]
              : palette.visor[0]
        plotter.putPixel(hx + dx, cy + dy, col, s.y)
      }
    }
  }
  const topY = cy - hh
  if (p > 0.6) {
    drawLeafSprout(plotter, hx, topY, s.y, wave > 0 ? 1 : 0, palette)
  }
  return topY - 4
}

/** Honor & degree medallion cradled by connected emerald laurel sprigs. */
export function drawLaurelCrown(
  plotter: PixelPlotter,
  s: GardenSpecimen,
  hx: number,
  hy: number,
  bloom: number,
  detail: number,
  palette: GardenThemePalette,
): number {
  const p = easeOutQuad(bloom)
  const r = (2.0 + 4.2 * p) * detail
  const cy = hy - r * 0.58
  const arcR = r * 1.26

  for (const side of [-1, 1] as const) {
    for (let step = 0; step <= 18; step++) {
      const ang = (0.28 + (step / 18) * 0.98) * Math.PI * 0.68
      const lx = hx + side * Math.sin(ang) * arcR
      const ly = cy + Math.cos(ang) * (arcR * 0.78) - r * 0.06
      plotter.putPixel(lx, ly, palette.leaf[0], s.y)
      if (step % 3 === 0) {
        const lc = step % 6 === 0 ? palette.leaf[3] : palette.leaf[2]
        plotter.putPixel(lx + side * 1.1, ly - 0.5, lc, s.y)
        plotter.putPixel(lx + side * 1.1, ly - 1.3, palette.leaf[1], s.y)
        plotter.putPixel(lx - side * 0.7, ly + 0.6, lc, s.y)
      }
    }
  }

  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
      const d = Math.hypot(dx, dy)
      if (d > r + 0.25) continue
      const light = -0.6 * (dx / r) - 0.75 * (dy / r)
      const col =
        d > r - 0.95
          ? palette.laurel[0]
          : d > r - 1.85
            ? light > 0.15
              ? palette.laurel[4]
              : light > -0.35
                ? palette.laurel[2]
                : palette.laurel[1]
            : light > 0.4
              ? palette.laurel[4]
              : light > 0
                ? palette.laurel[3]
                : palette.laurel[2]
      plotter.putPixel(hx + dx, cy + dy, col, s.y)
    }
  }
  if (p > 0.55) {
    plotter.putPixel(hx, cy - 2, palette.laurel[4], s.y)
    plotter.putPixel(hx - 1, cy - 1, palette.laurel[4], s.y)
    plotter.putPixel(hx + 1, cy - 1, palette.laurel[1], s.y)
    plotter.putPixel(hx - 2, cy, palette.laurel[3], s.y)
    plotter.putPixel(hx, cy, palette.laurel[4], s.y)
    plotter.putPixel(hx + 2, cy, palette.laurel[0], s.y)
    plotter.putPixel(hx - 1, cy + 1, palette.laurel[1], s.y)
    plotter.putPixel(hx + 1, cy + 1, palette.laurel[0], s.y)
    plotter.putPixel(hx, cy + 2, palette.laurel[0], s.y)
  }
  return Math.round(cy - r - 2)
}

/** Open ivory-and-Prussian archival manuscript book with terracotta ribbon bookmark. */
export function drawFolioBloom(
  plotter: PixelPlotter,
  s: GardenSpecimen,
  hx: number,
  hy: number,
  bloom: number,
  detail: number,
  palette: GardenThemePalette,
): number {
  const p = easeOutQuad(bloom)
  const hw = Math.max(2, Math.round((2 + 4.5 * p) * detail))
  const hh = Math.max(2, Math.round((1.8 + 3.3 * p) * detail))
  const cy = hy - hh - 1

  for (let dy = -hh + 1; dy <= hh + 1; dy++) {
    for (let dx = -hw - 1; dx <= hw + 1; dx++) {
      plotter.putPixel(
        hx + dx,
        cy + dy,
        dx < -hw + 1 || dy > hh - 1 ? palette.folioCover[0] : palette.folioCover[1],
        s.y,
      )
    }
  }
  for (let dx = -hw; dx <= hw; dx++) {
    if (dx === 0) continue
    const arch = Math.round(Math.sin((Math.abs(dx) / Math.max(1, hw)) * Math.PI) * -1.2)
    for (let dy = -hh + arch; dy <= hh - 1 + arch; dy++) {
      const isLine = Math.abs(dy) % 2 === 0 && Math.abs(dx) >= 2 && Math.abs(dx) <= hw - 1
      plotter.putPixel(
        hx + dx,
        cy + dy,
        isLine ? palette.folioPage[0] : dx < 0 ? palette.folioPage[2] : palette.folioPage[1],
        s.y,
      )
    }
  }
  for (let dy = -hh; dy <= hh; dy++) {
    plotter.putPixel(hx, cy + dy, palette.folioCover[2], s.y)
  }
  plotter.putPixel(hx + 1, cy + hh, palette.folioRibbon, s.y)
  plotter.putPixel(hx + 1, cy + hh + 1, palette.folioRibbon, s.y)
  plotter.putPixel(hx + 1, cy + hh + 2, palette.folioRibbon, s.y)
  return cy - hh - 2
}

/** Recognizable ground Bitcoin coin (`₿`) in warm burnished amber-gold (~26×18 CSS px). */
export function drawBtcCoin(
  plotter: PixelPlotter,
  cx: number,
  cy: number,
  growth: number,
  detail: number,
  palette: GardenThemePalette,
) {
  const p = easeOutQuad(growth)
  if (p <= 0) return
  const rx = Math.max(4, 5.6 * detail * p)
  const ry = Math.max(3, 4.0 * detail * p)
  const baseY = Math.round(cy + ry + 1)

  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1.02) {
        plotter.putPixel(cx + dx, cy + dy + 1, palette.btc[0], baseY)
      }
    }
  }
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      const d2 = (dx / rx) ** 2 + (dy / ry) ** 2
      if (d2 > 1.02) continue
      const isRim = d2 > 0.72
      const light = -dx / rx - dy / ry
      const col = isRim
        ? light > 0.45
          ? palette.btc[4]
          : light > -0.2
            ? palette.btc[1]
            : palette.btc[0]
        : light > 0.52
          ? palette.btc[4]
          : light > -0.2
            ? palette.btc[3]
            : palette.btc[2]
      plotter.putPixel(cx + dx, cy + dy, col, baseY)
    }
  }
  if (p > 0.55) {
    const gx = Math.round(cx)
    const gy = Math.round(cy)
    const ink = palette.btc[0]
    plotter.putPixel(gx, gy - 3, ink, baseY)
    plotter.putPixel(gx - 1, gy - 2, ink, baseY)
    plotter.putPixel(gx, gy - 2, ink, baseY)
    plotter.putPixel(gx - 1, gy - 1, ink, baseY)
    plotter.putPixel(gx + 1, gy - 1, ink, baseY)
    plotter.putPixel(gx - 1, gy, ink, baseY)
    plotter.putPixel(gx, gy, ink, baseY)
    plotter.putPixel(gx - 1, gy + 1, ink, baseY)
    plotter.putPixel(gx + 1, gy + 1, ink, baseY)
    plotter.putPixel(gx - 1, gy + 2, ink, baseY)
    plotter.putPixel(gx, gy + 2, ink, baseY)
    plotter.putPixel(gx, gy + 3, ink, baseY)
  }
}

/** Recognizable ground Ethereum coin with crisp two-tone diamond octahedron. */
export function drawEthCoin(
  plotter: PixelPlotter,
  cx: number,
  cy: number,
  growth: number,
  detail: number,
  palette: GardenThemePalette,
) {
  const p = easeOutQuad(growth)
  if (p <= 0) return
  const rx = Math.max(4, 5.5 * detail * p)
  const ry = Math.max(3, 3.9 * detail * p)
  const baseY = Math.round(cy + ry + 1)

  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1.02) {
        plotter.putPixel(cx + dx, cy + dy + 1, palette.eth[0], baseY)
      }
    }
  }
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      const d2 = (dx / rx) ** 2 + (dy / ry) ** 2
      if (d2 > 1.02) continue
      const isRim = d2 > 0.72
      const light = -dx / rx - dy / ry
      const col = isRim
        ? light > 0.4
          ? palette.eth[4]
          : palette.eth[0]
        : light > 0.5
          ? palette.eth[4]
          : palette.eth[3]
      plotter.putPixel(cx + dx, cy + dy, col, baseY)
    }
  }
  if (p > 0.55) {
    const gx = Math.round(cx)
    const gy = Math.round(cy)
    plotter.putPixel(gx, gy - 2, palette.eth[1], baseY)
    plotter.putPixel(gx - 1, gy - 1, palette.eth[2], baseY)
    plotter.putPixel(gx, gy - 1, palette.eth[1], baseY)
    plotter.putPixel(gx + 1, gy - 1, palette.eth[0], baseY)
    plotter.putPixel(gx - 2, gy, palette.eth[1], baseY)
    plotter.putPixel(gx - 1, gy, palette.eth[0], baseY)
    plotter.putPixel(gx, gy, palette.eth[0], baseY)
    plotter.putPixel(gx + 1, gy, palette.eth[0], baseY)
    plotter.putPixel(gx + 2, gy, palette.eth[0], baseY)
    plotter.putPixel(gx - 1, gy + 1, palette.eth[2], baseY)
    plotter.putPixel(gx, gy + 1, palette.eth[1], baseY)
    plotter.putPixel(gx + 1, gy + 1, palette.eth[0], baseY)
    plotter.putPixel(gx, gy + 2, palette.eth[0], baseY)
  }
}

/** Recognizable ground Solana coin: obsidian oval with 3 staggered horizontal bars. */
export function drawSolCoin(
  plotter: PixelPlotter,
  cx: number,
  cy: number,
  growth: number,
  detail: number,
  palette: GardenThemePalette,
) {
  const p = easeOutQuad(growth)
  if (p <= 0) return
  const rx = Math.max(4, 5.5 * detail * p)
  const ry = Math.max(3, 3.9 * detail * p)
  const baseY = Math.round(cy + ry + 1)

  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1.02) {
        plotter.putPixel(cx + dx, cy + dy + 1, palette.sol[0], baseY)
      }
    }
  }
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      const d2 = (dx / rx) ** 2 + (dy / ry) ** 2
      if (d2 > 1.02) continue
      plotter.putPixel(cx + dx, cy + dy, d2 > 0.74 ? palette.sol[0] : palette.sol[1], baseY)
    }
  }
  if (p > 0.55) {
    const gx = Math.round(cx)
    const gy = Math.round(cy)
    for (let dx = -2; dx <= 2; dx++) {
      plotter.putPixel(gx + dx + 1, gy - 2, palette.sol[2], baseY)
      plotter.putPixel(gx + dx, gy, palette.sol[3], baseY)
      plotter.putPixel(gx + dx - 1, gy + 2, palette.sol[4], baseY)
    }
  }
}

/**
 * Wind-drifting archival banknote fluttering smoothly with a close attached
 * shadow anchor so zero orphaned shadow dashes appear.
 */
export function drawFloatingBill(
  plotter: PixelPlotter,
  bill: FloatingBill,
  detail: number,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
) {
  const sc = Math.max(0.84, Math.min(1.16, detail * bill.scale))
  const flutter = windEnabled ? Math.sin(timeSec * 3.0 + bill.tiltPhase) : 0
  const halfW = Math.max(4, Math.round(5.5 * sc))
  const halfH = Math.max(
    2,
    Math.round((1.8 + 1.0 * Math.abs(Math.cos(timeSec * 1.85 + bill.tiltPhase))) * sc),
  )
  const bobY = windEnabled ? Math.sin(timeSec * bill.bobFreq + bill.phase) * bill.bobAmp : 0
  const cy = Math.round(bill.groundY - Math.max(10, bill.altitude + bobY))
  const cx = Math.round(bill.x)
  const shadowBaseY = cy + Math.round(Math.min(13, 8 + halfH * 2))

  for (let dy = -halfH; dy <= halfH; dy++) {
    for (let dx = -halfW; dx <= halfW; dx++) {
      const waveY = Math.round(Math.sin((dx / Math.max(1, halfW)) * 2.2 + flutter) * 0.85)
      const shearX = Math.round(dy * flutter * 0.32)
      const isOuter = Math.abs(dx) === halfW || Math.abs(dy) === halfH
      const isSeal = Math.abs(dx) <= 1 && dy === 0
      const col = isOuter
        ? palette.bill[0]
        : isSeal
          ? palette.billSeal[1]
          : dx < 0
            ? palette.bill[4]
            : palette.bill[3]
      plotter.putPixel(cx + dx + shearX, cy + dy + waveY, col, shadowBaseY)
    }
  }
}
