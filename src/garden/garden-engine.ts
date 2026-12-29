import { drawHumanoidBot, drawKeeper, drawMarsRover, drawRoboDog } from './draw-actors'
import {
  drawBotSprout,
  drawBtcCoin,
  drawCoinLotus,
  drawEthCoin,
  drawFloatingBill,
  drawFolioBloom,
  drawLaurelCrown,
  drawQuantBloom,
  drawSolCoin,
  drawTreadBot,
} from './draw-botanicals'
import type {
  AmbientKind,
  BubbleGlyph,
  FloatingBill,
  GardenInteraction,
  GardenItem,
  GardenKeeper,
  GardenSpecimen,
  GardenThemePalette,
  GrassBlade,
  HeadPos,
  PixelPlotter,
  RoamingRobot,
  RobotArchetype,
  SpecimenSpecies,
  StemLeaf,
} from './types'

export interface GardenEngine {
  width: number
  height: number
  duration: number
  pixels: Uint32Array
  render: (
    timeSec: number,
    windEnabled: boolean,
    activeIndex: number,
    palette: GardenThemePalette,
  ) => void
  specimenAt: (px: number, py: number) => number
  isActorAt: (px: number, py: number) => boolean
  headOf: (index: number) => HeadPos | null
  interactAt: (px: number, py: number, currentTimeSec: number) => GardenInteraction
  getActivityText: () => string
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

function segProgress(t: number, a: number, b: number): number {
  return clamp01((t - a) / (b - a))
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t)
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t)
}

function createRng(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000
  }
}

const SOUVENIR_CYCLE: AmbientKind[] = ['coin-btc', 'coin-eth', 'coin-sol', 'tuft']
const COIN_KINDS: AmbientKind[] = ['coin-btc', 'coin-eth', 'coin-sol']
const ARCHETYPES: Array<{ archetype: RobotArchetype; name: string }> = [
  { archetype: 'humanoid', name: 'atlas' },
  { archetype: 'mars-rover', name: 'rover' },
  { archetype: 'robo-dog', name: 'spot' },
]

function isAmbientKind(k: SpecimenSpecies | AmbientKind): k is AmbientKind {
  return k === 'tuft' || k === 'coin-btc' || k === 'coin-eth' || k === 'coin-sol'
}

export function createGardenEngine(
  rawWidth: number,
  rawHeight: number,
  items: GardenItem[],
  seed: number,
): GardenEngine {
  const width = Math.max(24, Math.floor(rawWidth))
  const height = Math.max(24, Math.floor(rawHeight))
  const isCompact = width < 220
  const rand = createRng(seed || 202612)
  const range = (min: number, max: number) => min + (max - min) * rand()
  const randInt = (n: number) => Math.floor(rand() * n)

  const detail = isCompact
    ? Math.max(0.64, Math.min(0.86, (height / 240) * 0.92))
    : Math.max(0.76, Math.min(1.24, (height / 360) * 1.05))
  const pixels = new Uint32Array(width * height)
  const shadow = new Uint8Array(width * height)
  const ownerId = new Uint16Array(width * height)
  let currentOwner = 0
  let souvenirCursor = 0
  let coinCursor = 0
  let lastRenderTime = 0
  let activityText = 'cong watering sprouts · click bots or blank paper'

  const marginTop = isCompact ? Math.min(height * 0.24, 34) : Math.min(height * 0.36, 54 * detail)
  const marginX = isCompact ? Math.min(width * 0.08, 16) : Math.min(width * 0.14, 30 * detail)
  const field = {
    x0: marginX,
    x1: Math.max(marginX + 12, width - marginX),
    y0: marginTop,
    y1: Math.max(marginTop + 12, height - 12 * detail),
  }

  const specimens: GardenSpecimen[] = []
  const itemAnchors: Array<{ x: number; y: number; species: SpecimenSpecies; id: number }> = []
  const coinAnchors: Array<{ x: number; y: number }> = []

  const hasClearance = (cx: number, cy: number, rx: number, ry: number): boolean => {
    for (const s of specimens) {
      const dx = (s.x - cx) / rx
      const dy = (s.y - cy) / ry
      if (dx * dx + dy * dy < 1) return false
    }
    return true
  }

  const makeSpecimen = (
    x: number,
    y: number,
    species: SpecimenSpecies | AmbientKind,
    start: number,
    id = -1,
    featured = false,
  ): GardenSpecimen => {
    const depthScale =
      detail * (0.86 + 0.24 * clamp01((y - field.y0) / Math.max(1, field.y1 - field.y0)))
    const ambient = isAmbientKind(species)
    const isCoin = ambient && species !== 'tuft'
    const baseHeight =
      ambient || species === 'tread-bot'
        ? 0
        : species === 'quant-bloom' || species === 'coin-lotus' || species === 'laurel-crown'
          ? range(36, 50)
          : range(28, 42)
    const heightPx = baseHeight * (featured ? 1.1 : 1) * depthScale * (isCompact ? 0.74 : 1)

    const spreadX =
      (!ambient ? range(7.5, 11.5) : species === 'tuft' ? range(3.5, 6.2) : range(5.8, 7.4)) *
      depthScale
    const spreadY = spreadX * 0.34
    const bladeCount = Math.round(
      (!ambient ? range(12, 18) : species === 'tuft' ? range(7, 12) : range(2, 4)) *
        depthScale *
        Math.sqrt(detail),
    )
    const blades: GrassBlade[] = []
    for (let i = 0; i < bladeCount; i++) {
      const rad = isCoin ? 0.8 + 0.3 * rand() : Math.sqrt(rand()) * (0.25 + 0.75 * rand())
      const angle = rand() * Math.PI * 2
      const ox = Math.cos(angle) * rad * spreadX
      const oy = Math.sin(angle) * rad * spreadY
      const len = isCoin
        ? range(2.2, 3.8) * depthScale
        : range(3.5, 8.8) * depthScale * (1 - 0.3 * rad)
      blades.push({
        ox,
        oy,
        len,
        lean: ((ox / Math.max(1, spreadX)) * range(1.2, 3.8) + range(-1.1, 1.1)) * detail,
        delay: clamp01(0.5 * rad + 0.16 * rand()),
        tone: randInt(3),
        wide: rand() < 0.22,
      })
    }
    blades.sort((a, b) => a.oy - b.oy)

    const leaves: StemLeaf[] = []
    if (!ambient && species !== 'tread-bot') {
      const leafCount = species === 'laurel-crown' ? 4 : 2 + randInt(2)
      let side: 1 | -1 = rand() < 0.5 ? -1 : 1
      for (let i = 0; i < leafCount; i++) {
        leaves.push({
          at: 0.24 + i * range(0.14, 0.19) + range(-0.02, 0.02),
          side,
          len: range(5.2, 8.6) * depthScale,
          width: range(1.5, 2.4) * depthScale,
          rest: range(0.28, 0.66),
        })
        side = side === 1 ? -1 : 1
      }
    }

    return {
      x,
      y,
      species,
      id,
      featured,
      start,
      life: !ambient ? range(1.8, 2.7) : range(0.9, 1.5),
      height: heightPx,
      bend: species === 'tread-bot' ? 0 : range(-4.2, 4.2) * depthScale,
      phase: rand() * Math.PI * 2,
      blades,
      leaves,
    }
  }

  // Farthest-point cluster layout preserving serene blank-paper breathing room
  const clusterCount = Math.max(
    2,
    Math.min(isCompact ? 4 : 6, Math.round(Math.max(items.length, 3) / 2.8)),
  )
  const clusters: Array<{ x: number; y: number; start: number }> = []
  for (let i = 0; i < clusterCount; i++) {
    let best = { x: (field.x0 + field.x1) / 2, y: (field.y0 + field.y1) / 2 }
    let bestDist = -1
    for (let attempt = 0; attempt < 20; attempt++) {
      const cx = range(field.x0 + 10, field.x1 - 10)
      const cy = range(field.y0 + 10, field.y1 - 10)
      let minDist = Number.POSITIVE_INFINITY
      for (const c of clusters) {
        const dx = c.x - cx
        const dy = (c.y - cy) * 1.55
        minDist = Math.min(minDist, dx * dx + dy * dy)
      }
      if (minDist > bestDist) {
        bestDist = minDist
        best = { x: cx, y: cy }
      }
    }
    clusters.push({ ...best, start: range(0.04, 0.72) })
  }

  const clusterItems: Array<Array<{ item: GardenItem; idx: number }>> = clusters.map(() => [])
  items.forEach((item, idx) => {
    clusterItems[idx % clusters.length].push({ item, idx })
  })

  clusters.forEach((cluster, cIdx) => {
    const rx = range(30, 50) * detail
    const ry = rx * range(0.46, 0.66)
    for (const { item, idx } of clusterItems[cIdx]) {
      let placed = false
      for (let attempt = 0; attempt < 80; attempt++) {
        const spread = 1 + 0.16 * Math.max(0, attempt - 10)
        const angle = rand() * Math.PI * 2
        const r = Math.sqrt(rand()) * spread
        const px = cluster.x + Math.cos(angle) * r * rx
        const py = cluster.y + Math.sin(angle) * r * ry
        if (px < field.x0 || px > field.x1 || py < field.y0 || py > field.y1) continue
        if (
          attempt < 62 &&
          !hasClearance(px, py, (isCompact ? 19 : 22) * detail, (isCompact ? 11 : 13) * detail)
        )
          continue
        const delay = Math.min(0.92, cluster.start + Math.min(r, 1.0) * 0.25 + rand() * 0.2)
        specimens.push(makeSpecimen(px, py, item.species, delay, idx, Boolean(item.featured)))
        itemAnchors.push({ x: px, y: py, species: item.species, id: idx })
        placed = true
        break
      }
      if (!placed) {
        const fx = Math.max(field.x0, Math.min(field.x1, cluster.x + range(-16, 16)))
        const fy = Math.max(field.y0, Math.min(field.y1, cluster.y + range(-10, 10)))
        specimens.push(
          makeSpecimen(
            fx,
            fy,
            item.species,
            Math.min(0.92, cluster.start),
            idx,
            Boolean(item.featured),
          ),
        )
        itemAnchors.push({ x: fx, y: fy, species: item.species, id: idx })
      }
    }

    const decorCount = isCompact ? 1 : 3 + randInt(3)
    for (let t = 0; t < decorCount; t++) {
      const angle = rand() * Math.PI * 2
      const r = 0.55 + rand() * 0.9
      const tx = cluster.x + Math.cos(angle) * r * rx * 1.15
      const ty = cluster.y + Math.sin(angle) * r * ry * 1.15
      if (tx < 12 * detail || tx > width - 12 * detail || ty < 26 * detail || ty > height - 8) {
        continue
      }
      if (hasClearance(tx, ty, 12 * detail, 7 * detail)) {
        const isCoin = rand() > 0.52
        const kind: AmbientKind = isCoin ? COIN_KINDS[coinCursor++ % COIN_KINDS.length] : 'tuft'
        specimens.push(
          makeSpecimen(tx, ty, kind, Math.min(0.95, cluster.start + 0.3 + rand() * 0.4)),
        )
        if (isCoin) coinAnchors.push({ x: tx, y: ty })
      }
    }
  })

  // Quiet negative-space tufts & stray BTC/ETH/SOL coins
  const roamGroups = isCompact ? 1 : Math.max(3, Math.min(6, Math.round(clusters.length * 1.05)))
  for (let g = 0; g < roamGroups; g++) {
    const gx = range(16 * detail, width - 16 * detail)
    const gy = range(field.y0, height - 10)
    const gStart = range(0.18, 0.92)
    const count = isCompact ? 1 : 2 + randInt(2)
    for (let k = 0; k < count; k++) {
      const tx = gx + range(-22, 22) * detail
      const ty = gy + range(-9, 9) * detail
      if (tx < 12 * detail || tx > width - 12 * detail || ty < 26 * detail || ty > height - 8) {
        continue
      }
      if (hasClearance(tx, ty, 12 * detail, 7 * detail)) {
        const isCoin = k === 0 || rand() > 0.65
        const kind: AmbientKind = isCoin ? COIN_KINDS[coinCursor++ % COIN_KINDS.length] : 'tuft'
        specimens.push(makeSpecimen(tx, ty, kind, gStart + rand() * 0.25))
        if (isCoin) coinAnchors.push({ x: tx, y: ty })
      }
    }
  }

  let duration = 0
  for (const s of specimens) {
    duration = Math.max(duration, s.start + s.life)
  }

  const pickTarget = (preferCoins: boolean) => {
    if (preferCoins && coinAnchors.length > 0) {
      const c = coinAnchors[randInt(coinAnchors.length)]
      return {
        x: Math.max(20, Math.min(width - 20, c.x - 20)),
        y: Math.max(field.y0 + 14, Math.min(height - 10, c.y + 3)),
      }
    }
    if (itemAnchors.length > 0) {
      const a = itemAnchors[randInt(itemAnchors.length)]
      return {
        x: Math.max(20, Math.min(width - 20, a.x + range(-18, 18) * detail)),
        y: Math.max(field.y0 + 14, Math.min(height - 10, a.y + range(6, 12) * detail)),
      }
    }
    return { x: range(26, width - 26), y: range(field.y0 + 14, height - 14) }
  }

  // Ensure a showcase BTC coin sits cleanly in front of the Mars rover on load
  const roverX = isCompact
    ? Math.max(28, Math.min(width - 32, width * 0.72))
    : Math.max(28, Math.min(width - 38, width * 0.5))
  const roverY = isCompact
    ? Math.min(height - 10, Math.max(field.y0 + 24, height * 0.82))
    : Math.min(height - 12, Math.max(field.y0 + 26, height * 0.72))
  const showcaseCoinX = Math.min(width - (isCompact ? 10 : 14), roverX + (isCompact ? 20 : 26))
  specimens.push(makeSpecimen(showcaseCoinX, roverY + 1, 'coin-btc', 0.1))
  coinAnchors.push({ x: showcaseCoinX, y: roverY + 1 })

  // 3 LARGE botanical-harmonized roaming robots (~38-64 CSS px tall on desktop; 2 spaced on compact mobile)
  const activeArchetypes = isCompact ? ARCHETYPES.slice(0, 2) : ARCHETYPES
  const robots: RoamingRobot[] = activeArchetypes.map((def, idx) => {
    const startX = idx === 1 ? roverX : width * (isCompact ? 0.16 : idx === 0 ? 0.24 : 0.78)
    const startY =
      idx === 1
        ? roverY
        : Math.min(
            height - 12,
            Math.max(field.y0 + 26, height * (isCompact ? 0.74 : idx === 0 ? 0.58 : 0.62)),
          )
    const next = pickTarget(def.archetype === 'mars-rover')
    return {
      id: idx,
      name: def.name,
      archetype: def.archetype,
      x: Math.max(20, Math.min(width - 20, startX)),
      y: startY,
      tx: next.x,
      ty: next.y,
      facing: idx === 2 ? -1 : 1,
      speed: def.archetype === 'mars-rover' ? 10 : def.archetype === 'robo-dog' ? 16 : 13,
      phase: idx * 2.1,
      state: idx === 1 ? 'scan' : isCompact ? 'admire' : 'walk',
      timer: idx === 1 ? 3.2 : isCompact ? 3.0 : 0,
      chatPartner: false,
      glyph: idx === 1 ? 'scan' : idx === 2 ? 'heart' : 'spark',
    }
  })

  // Walking human figure (Mini-Cong, ~66 CSS px tall) starting beside a lush tuft watering
  const waterTarget = (isCompact
    ? (itemAnchors.find(
        (a) => (a.species === 'folio-bloom' || a.species === 'laurel-crown') && a.y < height * 0.65,
      ) ?? itemAnchors.find((a) => a.y < height * 0.65))
    : itemAnchors.find((a) => a.species === 'folio-bloom' || a.species === 'laurel-crown')) ??
    itemAnchors[0] ?? {
      x: width * (isCompact ? 0.48 : 0.45),
      y: height * (isCompact ? 0.48 : 0.58),
      species: 'folio-bloom' as SpecimenSpecies,
      id: 0,
    }
  const keeper: GardenKeeper = {
    x: Math.max(22, Math.min(width - 22, waterTarget.x + 22)),
    y: Math.min(height - 10, waterTarget.y + 4),
    tx: waterTarget.x + 22,
    ty: Math.min(height - 10, waterTarget.y + 4),
    facing: -1,
    speed: 15,
    phase: 0.4,
    state: 'water',
    timer: 3.4,
    nextAction: 'chat',
    targetRobotId: 0,
    targetSpecimenIdx: waterTarget.id,
    cycleStep: 0,
    glyph: 'dots',
  }

  // Wind-drifting banknotes with close attached shadows
  const initialBills = isCompact ? 2 : 5
  const floatingBills: FloatingBill[] = []
  const spawnBill = (startX: number): FloatingBill => ({
    x: startX,
    groundY: range(field.y0 + 18, height - 16),
    altitude: range(22, Math.min(60, height * 0.36)),
    vx: range(11, 19),
    bobAmp: range(2.8, 5.5),
    bobFreq: range(1.3, 2.1),
    phase: rand() * Math.PI * 2,
    tiltPhase: rand() * Math.PI * 2,
    scale: range(0.88, 1.12),
  })
  for (let i = 0; i < initialBills; i++) {
    floatingBills.push(spawnBill((i / initialBills) * width + range(-14, 14)))
  }

  const headCoords = new Float32Array(Math.max(1, items.length) * 3).fill(-1)

  const plotter: PixelPlotter = {
    putPixel(x, y, color, baseY) {
      const rx = Math.round(x)
      const ry = Math.round(y)
      const elev = baseY - ry
      if (elev < 0) return
      if (rx >= 0 && rx < width && ry >= 0 && ry < height) {
        const idx = ry * width + rx
        pixels[idx] = color
        ownerId[idx] = currentOwner
      }
      const sx = Math.round(rx + 0.58 * elev + 1)
      const sy = Math.round(baseY + 0.2 * elev)
      if (sx >= 0 && sx < width && sy >= 0 && sy < height) {
        const sIdx = sy * width + sx
        const strength = elev < 5 * detail ? 2 : 1
        if (shadow[sIdx] < strength) shadow[sIdx] = strength
      }
    },
  }

  const stemXAt = (s: GardenSpecimen, t: number, wind: number) =>
    s.x + s.bend * t * t + wind * s.height * 0.1 * t * t

  const drawRootCloud = (s: GardenSpecimen, palette: GardenThemePalette) => {
    if (!s.featured) return
    const rx = 10 * detail
    const ry = 3.5 * detail
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1) {
          const px = Math.round(s.x + dx)
          const py = Math.round(s.y + dy)
          if (px >= 0 && px < width && py >= 0 && py < height) {
            const idx = py * width + px
            if (pixels[idx] === 0) {
              pixels[idx] = dy < 0 ? palette.rootCloud[1] : palette.rootCloud[0]
            }
          }
        }
      }
    }
  }

  const drawBlade = (
    s: GardenSpecimen,
    blade: GrassBlade,
    growth: number,
    wind: number,
    palette: GardenThemePalette,
  ) => {
    const p = easeOutQuad(segProgress(growth, blade.delay, blade.delay + 0.44))
    if (p <= 0) return
    const bx = s.x + blade.ox
    const by = s.y + blade.oy
    const steps = Math.max(1, Math.ceil(1.4 * blade.len * p))
    for (let i = 0; i <= steps; i++) {
      const f = (i / steps) * p
      const px = bx + blade.lean * f * f + wind * blade.len * 0.14 * f * f
      const py =
        by -
        blade.len * f * (1 - 0.18 * f * Math.min(1, Math.abs(blade.lean) / Math.max(1, blade.len)))
      const toneIdx = Math.min(
        palette.grass.length - 1,
        blade.tone + (f > 0.72 ? 2 : f > 0.36 ? 1 : 0),
      )
      plotter.putPixel(px, py, palette.grass[toneIdx], by)
      if (blade.wide && f < 0.5) {
        plotter.putPixel(px + 1, py, palette.grass[Math.max(0, toneIdx - 1)], by)
      }
    }
  }

  const drawStem = (
    s: GardenSpecimen,
    reach: number,
    wind: number,
    palette: GardenThemePalette,
  ) => {
    const steps = Math.max(1, Math.ceil(s.height * reach * 1.3))
    for (let i = 0; i <= steps; i++) {
      const f = (i / steps) * reach
      const px = stemXAt(s, f, wind)
      const py = s.y - s.height * f
      plotter.putPixel(px, py, palette.stem[2], s.y)
      plotter.putPixel(px + 1, py, f < 0.12 ? palette.stem[0] : palette.stem[1], s.y)
    }
  }

  const drawLeaf = (
    s: GardenSpecimen,
    leaf: StemLeaf,
    reach: number,
    wind: number,
    palette: GardenThemePalette,
  ) => {
    const p = smoothstep(segProgress(reach, leaf.at, leaf.at + 0.3))
    if (p <= 0) return
    const ax = stemXAt(s, leaf.at, wind) + (leaf.side > 0 ? 1 : 0)
    const ay = s.y - s.height * leaf.at
    const ang = 1.45 + (leaf.rest - 1.45) * p + 0.06 * wind
    const dirX = Math.cos(ang) * leaf.side
    const dirY = -Math.sin(ang)
    const len = leaf.len * (0.28 + 0.72 * p)
    const steps = Math.max(1, Math.ceil(1.5 * len))
    for (let i = 0; i <= steps; i++) {
      const f = i / steps
      const droop = f * f * len * 0.2 * p
      const cx = ax + dirX * len * f
      const cy = ay + dirY * len * f + droop
      const halfW = Math.sin(Math.PI * f ** 0.75) * leaf.width * (0.4 + 0.6 * p)
      for (let w = -halfW; w <= halfW; w += 0.5) {
        const tone = w < -0.4 ? 3 : w > 0.6 ? 0 : f > 0.8 ? 3 : 2
        plotter.putPixel(cx - dirY * w * leaf.side * 0.3, cy + w, palette.leaf[tone], s.y)
      }
      plotter.putPixel(cx, cy, palette.leaf[1], s.y)
    }
  }

  const releaseChatPartner = () => {
    for (const bot of robots) {
      if (bot.chatPartner) {
        bot.chatPartner = false
        bot.state = bot.archetype === 'mars-rover' ? 'scan' : 'admire'
        bot.timer = range(1.6, 2.8)
      }
    }
  }

  const pickNextKeeperTask = () => {
    keeper.cycleStep = (keeper.cycleStep + 1) % 3
    if (keeper.cycleStep === 0) {
      const picks = itemAnchors.filter(
        (a) =>
          a.species === 'folio-bloom' || a.species === 'laurel-crown' || a.species === 'coin-lotus',
      )
      const target = picks[randInt(Math.max(1, picks.length))] ?? itemAnchors[0]
      keeper.nextAction = 'water'
      keeper.tx = target ? Math.max(20, Math.min(width - 20, target.x + 22)) : width * 0.45
      keeper.ty = target ? Math.min(height - 10, target.y + 4) : height * 0.6
      keeper.targetSpecimenIdx = target ? target.id : -1
      activityText = 'cong heading to water blooms'
    } else if (keeper.cycleStep === 1) {
      const picks = itemAnchors.filter(
        (a) =>
          a.species === 'tread-bot' || a.species === 'quant-bloom' || a.species === 'bot-sprout',
      )
      const target = picks[randInt(Math.max(1, picks.length))] ?? itemAnchors[0]
      keeper.nextAction = 'tinker'
      keeper.tx = target ? Math.max(20, Math.min(width - 20, target.x + 18)) : width * 0.6
      keeper.ty = target ? Math.min(height - 10, target.y + 4) : height * 0.6
      keeper.targetSpecimenIdx = target ? target.id : -1
      keeper.glyph = 'chart'
      activityText = 'cong checking a project bloom'
    } else {
      keeper.nextAction = 'chat'
      keeper.targetRobotId = (keeper.targetRobotId + 1) % robots.length
      const bot = robots[keeper.targetRobotId]
      const side = keeper.x < bot.x ? -1 : 1
      keeper.tx = Math.max(20, Math.min(width - 20, bot.x + side * 24))
      keeper.ty = Math.max(field.y0 + 12, Math.min(height - 10, bot.y + 1))
      keeper.glyph = 'heart'
      activityText = `cong walking to chat with ${bot.name}`
    }
    keeper.state = 'walk'
  }

  const stepRobots = (dt: number, windEnabled: boolean) => {
    if (!windEnabled || dt <= 0) return
    for (const bot of robots) {
      if (bot.chatPartner) {
        bot.state = 'chat'
        bot.facing = keeper.x >= bot.x ? 1 : -1
        continue
      }
      if (bot.state !== 'walk') {
        bot.timer -= dt
        if (bot.timer <= 0) {
          const next = pickTarget(bot.archetype === 'mars-rover' && rand() > 0.35)
          bot.tx = next.x
          bot.ty = next.y
          bot.facing = next.x >= bot.x ? 1 : -1
          bot.state = 'walk'
        }
        continue
      }
      const dx = bot.tx - bot.x
      const dy = bot.ty - bot.y
      const dist = Math.hypot(dx, dy)
      if (dist < 2.5) {
        bot.state = bot.archetype === 'mars-rover' ? 'scan' : 'admire'
        bot.glyph =
          bot.archetype === 'mars-rover' ? 'scan' : bot.archetype === 'robo-dog' ? 'heart' : 'spark'
        bot.timer = range(2.4, 4.2)
        continue
      }
      const step = Math.min(dist, bot.speed * dt)
      bot.x += (dx / dist) * step
      bot.y += (dy / dist) * step
      bot.facing = dx >= 0 ? 1 : -1
    }
  }

  const stepKeeper = (dt: number, windEnabled: boolean) => {
    if (!windEnabled || dt <= 0) return
    if (keeper.state !== 'walk') {
      keeper.timer -= dt
      if (keeper.timer <= 0) {
        if (keeper.state === 'chat') releaseChatPartner()
        pickNextKeeperTask()
      }
      return
    }
    if (keeper.nextAction === 'chat') {
      const bot = robots[keeper.targetRobotId]
      if (bot) {
        const side = keeper.x < bot.x ? -1 : 1
        keeper.tx = Math.max(20, Math.min(width - 20, bot.x + side * 24))
        keeper.ty = Math.max(field.y0 + 12, Math.min(height - 10, bot.y + 1))
      }
    }
    const dx = keeper.tx - keeper.x
    const dy = keeper.ty - keeper.y
    const dist = Math.hypot(dx, dy)
    if (dist < 2.8) {
      keeper.state = keeper.nextAction
      if (keeper.state === 'chat') {
        const bot = robots[keeper.targetRobotId]
        if (bot) {
          bot.chatPartner = true
          bot.state = 'chat'
          bot.glyph = bot.archetype === 'robo-dog' ? 'heart' : 'spark'
          keeper.facing = bot.x >= keeper.x ? 1 : -1
          bot.facing = keeper.x >= bot.x ? 1 : -1
          keeper.glyph = 'dots'
          activityText = `cong chatting with ${bot.name}`
        }
        keeper.timer = range(3.2, 4.4)
      } else if (keeper.state === 'water') {
        const anchor = itemAnchors.find((a) => a.id === keeper.targetSpecimenIdx)
        if (anchor) keeper.facing = anchor.x >= keeper.x ? 1 : -1
        activityText = 'cong watering sprouts'
        keeper.timer = range(2.8, 4.0)
      } else {
        const anchor = itemAnchors.find((a) => a.id === keeper.targetSpecimenIdx)
        if (anchor) keeper.facing = anchor.x >= keeper.x ? 1 : -1
        activityText = 'cong tuning a garden chart'
        keeper.timer = range(2.8, 4.0)
      }
      return
    }
    const step = Math.min(dist, keeper.speed * dt)
    keeper.x += (dx / dist) * step
    keeper.y += (dy / dist) * step
    keeper.facing = dx >= 0 ? 1 : -1
  }

  const stepBills = (dt: number, windEnabled: boolean) => {
    if (!windEnabled || dt <= 0) return
    for (const bill of floatingBills) {
      bill.x += bill.vx * dt
      if (bill.x > width + 18) {
        bill.x = -18
        bill.groundY = range(field.y0 + 18, height - 16)
        bill.altitude = range(22, Math.min(60, height * 0.36))
        bill.vx = range(11, 19)
      }
    }
  }

  const findRobotAt = (px: number, py: number): RoamingRobot | null => {
    for (let i = robots.length - 1; i >= 0; i--) {
      const bot = robots[i]
      const hw = bot.archetype === 'humanoid' ? 10 : 18
      const hh = bot.archetype === 'humanoid' ? 35 : bot.archetype === 'mars-rover' ? 26 : 22
      if (Math.abs(px - bot.x) <= hw && py >= bot.y - hh && py <= bot.y + 3) {
        return bot
      }
    }
    return null
  }

  const isKeeperAt = (px: number, py: number): boolean =>
    Math.abs(px - keeper.x) <= 10 && py >= keeper.y - 35 && py <= keeper.y + 3

  const drawSpecimen = (
    s: GardenSpecimen,
    timeSec: number,
    windEnabled: boolean,
    palette: GardenThemePalette,
  ) => {
    const rawP = (timeSec - s.start) / s.life
    if (s.id >= 0) headCoords[s.id * 3] = -1
    if (rawP <= 0) return

    const growth = clamp01(rawP)
    const wind = windEnabled
      ? (0.5 * Math.sin(0.044 * s.x + 0.03 * s.y - 1.45 * timeSec) +
          0.38 * Math.sin(0.013 * s.x - 0.02 * s.y - 0.62 * timeSec + 1.7) +
          0.14 * Math.sin(2.0 * timeSec + s.phase) +
          0.14) *
        (0.35 + 0.65 * smoothstep(growth))
      : 0

    currentOwner = 0
    if (isAmbientKind(s.species)) {
      for (const b of s.blades) drawBlade(s, b, growth * 1.1, wind, palette)
      if (s.species === 'coin-btc') drawBtcCoin(plotter, s.x, s.y - 1, growth, detail, palette)
      else if (s.species === 'coin-eth') drawEthCoin(plotter, s.x, s.y - 1, growth, detail, palette)
      else if (s.species === 'coin-sol') drawSolCoin(plotter, s.x, s.y - 1, growth, detail, palette)
      return
    }

    drawRootCloud(s, palette)
    const bladeReach = segProgress(growth, 0, 0.5)
    for (const b of s.blades) {
      if (b.oy <= 0) drawBlade(s, b, bladeReach, wind, palette)
    }

    if (s.species === 'tread-bot') {
      const bloom = segProgress(growth, 0.14, 1)
      if (bloom > 0) {
        currentOwner = s.id + 1
        const topY = drawTreadBot(plotter, s, bloom, detail, timeSec, windEnabled, palette)
        currentOwner = 0
        if (s.id >= 0) {
          headCoords[s.id * 3] = s.x
          headCoords[s.id * 3 + 1] = s.y
          headCoords[s.id * 3 + 2] = topY
        }
      }
      for (const b of s.blades) {
        if (b.oy > 0) drawBlade(s, b, bladeReach, wind, palette)
      }
      return
    }

    const stemReach = easeOutQuad(segProgress(growth, 0.14, 0.72))
    const bloomReach = segProgress(growth, 0.5, 1)

    if (stemReach > 0) {
      currentOwner = s.id + 1
      drawStem(s, stemReach, wind, palette)
      for (const leaf of s.leaves) drawLeaf(s, leaf, stemReach, wind, palette)
      currentOwner = 0
    }

    for (const b of s.blades) {
      if (b.oy > 0) drawBlade(s, b, bladeReach, wind, palette)
    }

    currentOwner = s.id + 1
    const hx = stemXAt(s, stemReach, wind) + 0.5
    const hy = s.y - s.height * stemReach
    let topY = hy - 8

    if (bloomReach > 0) {
      switch (s.species) {
        case 'quant-bloom':
          topY = drawQuantBloom(
            plotter,
            s,
            hx,
            hy,
            bloomReach,
            detail,
            timeSec,
            windEnabled,
            palette,
          )
          break
        case 'coin-lotus':
          topY = drawCoinLotus(
            plotter,
            s,
            hx,
            hy,
            bloomReach,
            detail,
            timeSec,
            windEnabled,
            palette,
          )
          break
        case 'bot-sprout':
          topY = drawBotSprout(
            plotter,
            s,
            hx,
            hy,
            bloomReach,
            detail,
            timeSec,
            windEnabled,
            palette,
          )
          break
        case 'laurel-crown':
          topY = drawLaurelCrown(plotter, s, hx, hy, bloomReach, detail, palette)
          break
        case 'folio-bloom':
          topY = drawFolioBloom(plotter, s, hx, hy, bloomReach, detail, palette)
          break
      }
    }
    currentOwner = 0

    if (stemReach > 0 && s.id >= 0) {
      headCoords[s.id * 3] = hx
      headCoords[s.id * 3 + 1] = hy
      headCoords[s.id * 3 + 2] = topY
    }
  }

  return {
    width,
    height,
    duration,
    pixels,
    render(timeSec, windEnabled, activeIndex, palette) {
      const dt = lastRenderTime > 0 ? Math.min(0.1, Math.max(0, timeSec - lastRenderTime)) : 0
      lastRenderTime = timeSec
      stepRobots(dt, windEnabled)
      stepKeeper(dt, windEnabled)
      stepBills(dt, windEnabled)

      pixels.fill(0)
      shadow.fill(0)
      ownerId.fill(0)

      // Depth-sort specimens, 3 large botanical robots & keeper seamlessly by y
      const list: Array<{ y: number; draw: () => void }> = []
      for (const s of specimens) {
        list.push({ y: s.y, draw: () => drawSpecimen(s, timeSec, windEnabled, palette) })
      }
      for (const bot of robots) {
        list.push({
          y: bot.y,
          draw: () => {
            currentOwner = 0
            if (bot.archetype === 'humanoid') {
              drawHumanoidBot(plotter, bot, timeSec, windEnabled, palette)
            } else if (bot.archetype === 'mars-rover') {
              drawMarsRover(plotter, bot, timeSec, windEnabled, palette)
            } else {
              drawRoboDog(plotter, bot, timeSec, windEnabled, palette)
            }
          },
        })
      }
      list.push({
        y: keeper.y,
        draw: () => {
          currentOwner = 0
          drawKeeper(plotter, keeper, timeSec, windEnabled, palette)
        },
      })

      list.sort((a, b) => a.y - b.y)
      for (const item of list) item.draw()

      // Floating banknotes gliding overhead with close attached shadows
      currentOwner = 0
      for (const bill of floatingBills) {
        drawFloatingBill(plotter, bill, detail, timeSec, windEnabled, palette)
      }

      // Pixel-exact 1px ink outline strictly around active specimen + cast shadows + paper fill
      const targetOwner = activeIndex + 1
      for (let i = 0; i < pixels.length; i++) {
        if (targetOwner > 0 && ownerId[i] !== targetOwner) {
          const x = i % width
          if (
            (x > 0 && ownerId[i - 1] === targetOwner) ||
            (x < width - 1 && ownerId[i + 1] === targetOwner) ||
            (i >= width && ownerId[i - width] === targetOwner) ||
            (i < pixels.length - width && ownerId[i + width] === targetOwner)
          ) {
            pixels[i] = palette.ink
            continue
          }
        }
        if (pixels[i] === 0) {
          pixels[i] =
            shadow[i] === 2 ? palette.shadowNear : shadow[i] === 1 ? palette.shadowFar : palette.bg
        }
      }
    },
    specimenAt(px, py) {
      const rx = Math.round(px)
      const ry = Math.round(py)
      const radius = Math.max(2, Math.round(3 * detail))
      let bestId = -1
      let bestDist = Number.POSITIVE_INFINITY
      for (let dy = -radius; dy <= radius; dy++) {
        const y = ry + dy
        if (y < 0 || y >= height) continue
        for (let dx = -radius; dx <= radius; dx++) {
          const x = rx + dx
          if (x < 0 || x >= width) continue
          const own = ownerId[y * width + x]
          if (own === 0) continue
          const d2 = dx * dx + dy * dy
          if (d2 < bestDist) {
            bestDist = d2
            bestId = own - 1
          }
        }
      }
      return bestId
    },
    isActorAt(px, py) {
      return isKeeperAt(px, py) || findRobotAt(px, py) !== null
    },
    headOf(index) {
      if (index < 0 || index * 3 + 2 >= headCoords.length || headCoords[index * 3] < 0) {
        return null
      }
      return {
        x: headCoords[index * 3],
        y: headCoords[index * 3 + 1],
        top: headCoords[index * 3 + 2],
      }
    },
    interactAt(px, py, currentTimeSec) {
      const hitSpec = this.specimenAt(px, py)
      if (hitSpec >= 0) {
        return { type: 'specimen', index: hitSpec }
      }
      const bot = findRobotAt(px, py)
      if (bot) {
        bot.state = 'react'
        bot.timer = 2.6
        const glyphs: BubbleGlyph[] = ['spark', 'heart', 'scan']
        bot.glyph = glyphs[randInt(glyphs.length)]
        activityText =
          bot.archetype === 'humanoid'
            ? `${bot.name} waves hello`
            : bot.archetype === 'mars-rover'
              ? `${bot.name} sweeps a garden scan`
              : `${bot.name} does a happy bow`
        return { type: 'actor', message: activityText }
      }
      if (isKeeperAt(px, py)) {
        keeper.state = 'wave'
        keeper.timer = 2.4
        keeper.glyph = 'heart'
        activityText = 'cong waves from the garden'
        return { type: 'actor', message: activityText }
      }

      // Empty blank paper click -> plant BTC/ETH/SOL coin or grass tuft + drift bill + beckon keeper
      const kind = SOUVENIR_CYCLE[souvenirCursor % SOUVENIR_CYCLE.length]
      souvenirCursor++
      const cx = Math.max(12, Math.min(width - 12, px))
      const cy = Math.max(22, Math.min(height - 8, py))
      specimens.push(makeSpecimen(cx, cy, kind, currentTimeSec - 0.05))
      if (kind !== 'tuft') coinAnchors.push({ x: cx, y: cy })
      if (floatingBills.length < 7) floatingBills.push(spawnBill(-14))

      releaseChatPartner()
      keeper.state = 'walk'
      keeper.nextAction = 'water'
      keeper.tx = Math.max(20, Math.min(width - 20, cx + (keeper.x <= cx ? -22 : 22)))
      keeper.ty = Math.max(field.y0 + 10, Math.min(height - 8, cy + 1))
      keeper.targetSpecimenIdx = -1
      const label = kind === 'tuft' ? 'sprout' : kind.replace('coin-', '').toUpperCase()
      activityText = `planted ${label} · cong coming to water`
      return { type: 'mint', kind, message: activityText }
    },
    getActivityText() {
      return activityText
    },
  }
}
