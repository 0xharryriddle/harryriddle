import type {
  BubbleGlyph,
  GardenKeeper,
  GardenThemePalette,
  PixelPlotter,
  RoamingRobot,
} from './types'

/**
 * Soft warm parchment pixel speech pill (`11×7` buffer px) without harsh borders.
 */
function drawPixelBubble(
  plotter: PixelPlotter,
  cx: number,
  bottomY: number,
  baseY: number,
  glyph: BubbleGlyph,
  palette: GardenThemePalette,
) {
  const hw = 5
  const h = 7
  const topY = bottomY - h
  const bx = Math.round(cx)

  for (let y = topY; y <= bottomY - 1; y++) {
    for (let dx = -hw; dx <= hw; dx++) {
      if (Math.abs(dx) === hw && (y === topY || y === bottomY - 1)) continue
      const isEdge = Math.abs(dx) === hw || y === topY || y === bottomY - 1
      plotter.putPixel(bx + dx, y, isEdge ? palette.bubble[0] : palette.bubble[1], baseY)
    }
  }
  plotter.putPixel(bx, bottomY, palette.bubble[0], baseY)
  plotter.putPixel(bx - 1, bottomY - 1, palette.bubble[1], baseY)

  const cy = topY + 2
  if (glyph === 'heart') {
    const c = palette.bubble[2]
    plotter.putPixel(bx - 1, cy, c, baseY)
    plotter.putPixel(bx + 1, cy, c, baseY)
    plotter.putPixel(bx - 2, cy + 1, c, baseY)
    plotter.putPixel(bx - 1, cy + 1, c, baseY)
    plotter.putPixel(bx, cy + 1, c, baseY)
    plotter.putPixel(bx + 1, cy + 1, c, baseY)
    plotter.putPixel(bx + 2, cy + 1, c, baseY)
    plotter.putPixel(bx - 1, cy + 2, c, baseY)
    plotter.putPixel(bx, cy + 2, c, baseY)
    plotter.putPixel(bx + 1, cy + 2, c, baseY)
    plotter.putPixel(bx, cy + 3, c, baseY)
  } else if (glyph === 'spark') {
    const c = palette.sparkle
    plotter.putPixel(bx, cy - 1, c, baseY)
    plotter.putPixel(bx - 1, cy + 1, palette.bubble[3], baseY)
    plotter.putPixel(bx, cy, c, baseY)
    plotter.putPixel(bx + 1, cy + 1, palette.bubble[3], baseY)
    plotter.putPixel(bx, cy + 1, c, baseY)
    plotter.putPixel(bx, cy + 2, palette.brass[3], baseY)
  } else if (glyph === 'chart') {
    plotter.putPixel(bx - 3, cy + 3, palette.chart[3], baseY)
    plotter.putPixel(bx - 2, cy + 2, palette.chart[3], baseY)
    plotter.putPixel(bx - 1, cy + 2, palette.chart[3], baseY)
    plotter.putPixel(bx, cy + 1, palette.chart[3], baseY)
    plotter.putPixel(bx + 1, cy + 1, palette.chart[3], baseY)
    plotter.putPixel(bx + 2, cy, palette.sparkle, baseY)
    plotter.putPixel(bx + 3, cy - 1, palette.sparkle, baseY)
  } else if (glyph === 'scan') {
    plotter.putPixel(bx - 3, cy + 2, palette.bubble[3], baseY)
    plotter.putPixel(bx - 1, cy + 1, palette.bubble[3], baseY)
    plotter.putPixel(bx + 1, cy, palette.sparkle, baseY)
    plotter.putPixel(bx + 3, cy + 1, palette.bubble[3], baseY)
  } else {
    plotter.putPixel(bx - 3, cy + 2, palette.bubble[0], baseY)
    plotter.putPixel(bx, cy + 2, palette.bubble[2], baseY)
    plotter.putPixel(bx + 3, cy + 2, palette.bubble[0], baseY)
  }
}

/** Shared helper for a tiny living 2-leaf emerald sprout growing out of a robot. */
function drawTinySprout(
  plotter: PixelPlotter,
  x: number,
  y: number,
  baseY: number,
  sway: number,
  palette: GardenThemePalette,
) {
  plotter.putPixel(x, y - 1, palette.stem[1], baseY)
  plotter.putPixel(x, y - 2, palette.stem[2], baseY)
  plotter.putPixel(x - 1 + sway, y - 3, palette.leaf[2], baseY)
  plotter.putPixel(x - 2 + sway, y - 3, palette.leaf[3], baseY)
  plotter.putPixel(x + 1 + sway, y - 3, palette.leaf[1], baseY)
  plotter.putPixel(x + 2 + sway, y - 4, palette.leaf[3], baseY)
  plotter.putPixel(x + 3 + sway, y - 4, palette.leaf[2], baseY)
}

/**
 * Botanical-harmonized humanoid garden guardian (~32 buffer px tall × 16 wide = 64×32 CSS px!).
 * Crafted from warm weathered sage-ivory ceramic, glazed terracotta joints, antiqued brass,
 * and a living moss patch + swaying 2-leaf emerald sprout on its shoulder.
 */
export function drawHumanoidBot(
  plotter: PixelPlotter,
  bot: RoamingRobot,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
) {
  const bx = Math.round(bot.x)
  const by = Math.round(bot.y)
  const f = bot.facing
  const walking = windEnabled && bot.state === 'walk'
  const stride = walking ? Math.round(Math.sin(timeSec * 8.2 + bot.phase) * 2.1) : 0
  const bob = walking ? Math.abs(Math.round(Math.sin(timeSec * 8.2 + bot.phase) * 0.9)) : 0
  const waving = bot.state === 'chat' || bot.state === 'react' || bot.state === 'admire'
  const wave = windEnabled && waving ? Math.round(Math.sin(timeSec * 7.2 + bot.phase) * 1.4) : 0
  const blink = windEnabled && Math.sin(timeSec * 0.9 + bot.phase * 2.1) > 0.95
  const sproutSway = windEnabled ? Math.round(Math.sin(timeSec * 2.0 + bot.phase) * 0.6) : 0

  // Two chunky articulated 9-px legs with brass knee rivets & charcoal-moss boots
  const drawLeg = (hipOff: number, shift: number, shade: boolean) => {
    for (let i = 0; i <= 9; i++) {
      const lx = bx + hipOff + (i < 5 ? shift : Math.round(shift * 0.3))
      const ly = by - i - (i >= 5 ? bob : 0)
      if (i <= 1) {
        // Grounded boot
        for (let dx = -1; dx <= 2; dx++) {
          plotter.putPixel(lx + dx * f, ly, i === 0 ? palette.ceramic[0] : palette.brass[0], by)
        }
      } else if (i === 5) {
        // Brass knee rivet
        plotter.putPixel(lx - 1, ly, palette.brass[1], by)
        plotter.putPixel(lx, ly, palette.brass[2], by)
        plotter.putPixel(lx + 1, ly, palette.brass[0], by)
      } else {
        plotter.putPixel(lx - 1, ly, shade ? palette.ceramic[1] : palette.ceramic[2], by)
        plotter.putPixel(lx, ly, shade ? palette.ceramic[2] : palette.ceramic[3], by)
        plotter.putPixel(lx + 1, ly, palette.ceramic[0], by)
      }
    }
  }
  drawLeg(-3, -stride, true)
  drawLeg(3, stride, false)

  // Sculpted weathered sage-ivory ceramic torso (11×9 buffer px)
  const torsoBot = by - 10 - bob
  const torsoTop = torsoBot - 9
  for (let y = torsoTop; y <= torsoBot; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (Math.abs(dx) === 5 && (y === torsoTop || y === torsoBot)) continue
      const isDarkEdge = dx === 5 || y === torsoBot || (dx === -5 && y > torsoTop + 2)
      const isTopLight = y <= torsoTop + 2 && dx < 2
      const inCore = Math.abs(dx - f) <= 1 && y >= torsoTop + 3 && y <= torsoTop + 5
      let col: number
      if (isDarkEdge) col = palette.ceramic[0]
      else if (inCore) col = dx - f === 0 && y === torsoTop + 4 ? palette.optic : palette.visor[0]
      else if (isTopLight) col = palette.ceramic[3]
      else if (dx < 1) col = palette.ceramic[2]
      else col = palette.ceramic[1]
      plotter.putPixel(bx + dx, y, col, by)
    }
  }

  // Living moss patch + tiny swaying 2-leaf emerald sprout on rear shoulder
  const mx = bx - f * 3
  plotter.putPixel(mx - 1, torsoTop, palette.leaf[1], by)
  plotter.putPixel(mx, torsoTop, palette.leaf[2], by)
  plotter.putPixel(mx + 1, torsoTop, palette.leaf[3], by)
  plotter.putPixel(mx, torsoTop + 1, palette.leaf[1], by)
  drawTinySprout(plotter, mx, torsoTop, by, sproutSway, palette)

  // Back arm
  for (let i = 0; i <= 7; i++) {
    const ax = bx - f * 6
    const ay = torsoTop + 1 + i + (i > 3 ? -Math.round(stride * 0.5) : 0)
    plotter.putPixel(ax, ay, i === 0 ? palette.terracotta[1] : palette.ceramic[1], by)
    plotter.putPixel(ax - f, ay, i === 7 ? palette.terracotta[0] : palette.ceramic[0], by)
  }

  // Front arm — waves cheerfully during chat/react/admire
  const sx = bx + f * 6
  const sy = torsoTop + 1
  if (waving) {
    plotter.putPixel(sx, sy, palette.terracotta[2], by)
    plotter.putPixel(sx + f, sy - 1, palette.terracotta[1], by)
    for (let i = 1; i <= 6; i++) {
      const ax = sx + f * 2 + (i > 3 ? wave : 0)
      const ay = sy - 1 - i
      plotter.putPixel(ax, ay, i === 6 ? palette.terracotta[2] : palette.ceramic[3], by)
      plotter.putPixel(ax + f, ay, i === 6 ? palette.terracotta[1] : palette.ceramic[1], by)
    }
  } else {
    for (let i = 0; i <= 7; i++) {
      const ay = sy + i + (i > 3 ? Math.round(stride * 0.5) : 0)
      plotter.putPixel(sx, ay, i === 0 ? palette.terracotta[2] : palette.ceramic[3], by)
      plotter.putPixel(sx + f, ay, i === 7 ? palette.terracotta[1] : palette.ceramic[1], by)
    }
  }

  // Large rounded dome head (12×9 buffer px) with pine-glass visor & happy eyes
  const hBot = torsoTop - 1
  const hTop = hBot - 8
  for (let y = hTop; y <= hBot; y++) {
    for (let dx = -6; dx <= 6; dx++) {
      if (Math.abs(dx) === 6 && (y === hTop || y === hBot)) continue
      if (Math.abs(dx) === 5 && y === hTop) continue
      const inVisor = Math.abs(dx - f) <= 4 && y >= hTop + 2 && y <= hBot - 2
      const isDark = dx === 6 || y === hBot
      const isHi = y <= hTop + 2 && dx < 2
      let col: number
      if (inVisor) col = y === hTop + 2 ? palette.visor[1] : palette.visor[0]
      else if (isDark) col = palette.ceramic[0]
      else if (isHi) col = palette.ceramic[3]
      else if (dx < 2) col = palette.ceramic[2]
      else col = palette.ceramic[1]
      plotter.putPixel(bx + dx, y, col, by)
    }
  }

  // Expressive glowing eyes (curve into happy `^ ^` arcs during chat/react)
  const ex = bx + f
  if (bot.state === 'chat' || bot.state === 'react') {
    for (const side of [-2, 2] as const) {
      plotter.putPixel(ex + side - 1, hTop + 5, palette.optic, by)
      plotter.putPixel(ex + side, hTop + 4, palette.optic, by)
      plotter.putPixel(ex + side + 1, hTop + 5, palette.optic, by)
    }
  } else {
    plotter.putPixel(ex - 2, hTop + 5, palette.optic, by)
    plotter.putPixel(ex + 2, hTop + 5, palette.optic, by)
    if (!blink) {
      plotter.putPixel(ex - 2, hTop + 4, palette.optic, by)
      plotter.putPixel(ex + 2, hTop + 4, palette.optic, by)
    }
  }

  // Curved brass stem-antenna tipped with a warm golden bud
  plotter.putPixel(bx, hTop - 1, palette.brass[1], by)
  plotter.putPixel(bx + f, hTop - 2, palette.brass[2], by)
  plotter.putPixel(bx + f, hTop - 3, palette.brass[3], by)
  plotter.putPixel(bx + f + 1, hTop - 3, palette.sparkle, by)

  if (bot.state === 'chat' || bot.state === 'react') {
    drawPixelBubble(plotter, bx, hTop - 6, by, bot.glyph, palette)
  }
}

/**
 * Botanical-harmonized Mars planetary rover (~22 buffer px tall × 32 wide = 44×64 CSS px!).
 * Features 3 chunky dark-moss rocker-bogie wheels, weathered ceramic & brass chassis,
 * a tiny mossy wildflower planter tucked on the aft deck, cobalt solar wing, and
 * panning twin-eye Mastcam emitting a delicate dotted optic scan fan.
 */
export function drawMarsRover(
  plotter: PixelPlotter,
  bot: RoamingRobot,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
) {
  const bx = Math.round(bot.x)
  const by = Math.round(bot.y)
  const f = bot.facing
  const wheelTick = windEnabled && bot.state === 'walk' ? Math.floor(timeSec * 8) % 2 : 0
  const scanning = bot.state === 'scan' || bot.state === 'react'
  const pan = windEnabled && scanning ? Math.round(Math.sin(timeSec * 2.5 + bot.phase) * 1.6) : 0

  // Diagonal rocker-bogie suspension arms
  for (let i = 0; i <= 5; i++) {
    plotter.putPixel(bx - 10 + i, by - 3 - Math.floor(i * 0.8), palette.brass[0], by)
    plotter.putPixel(bx - 5 + i, by - 7 + Math.floor(i * 0.8), palette.brass[1], by)
    plotter.putPixel(bx + i, by - 7, palette.ceramic[1], by)
    plotter.putPixel(bx + 5 + i, by - 7 + Math.floor(i * 0.8), palette.brass[1], by)
  }

  // 3 chunky rocker-bogie wheels (6×6 buffer px) with animated brass hub spokes
  for (const wx of [-10, 0, 10]) {
    for (let dy = -5; dy <= 0; dy++) {
      for (let dx = -2; dx <= 3; dx++) {
        if ((dx === -2 || dx === 3) && (dy === -5 || dy === 0)) continue
        const hub = dx >= 0 && dx <= 1 && dy >= -3 && dy <= -2
        const col = hub
          ? (dx + dy + wheelTick) % 2 === 0
            ? palette.brass[3]
            : palette.brass[1]
          : dy < -3
            ? palette.ceramic[1]
            : palette.ceramic[0]
        plotter.putPixel(bx + wx + dx, by + dy, col, by)
      }
    }
  }

  // Weathered ceramic & burnished brass thermal-foil chassis (22×7 buffer px)
  for (let dy = -13; dy <= -7; dy++) {
    for (let dx = -11; dx <= 11; dx++) {
      const isEdge = Math.abs(dx) === 11 || dy === -7
      const isFoil = dx * f < -2 && dy >= -11 && dy <= -9
      const col = isEdge
        ? palette.ceramic[0]
        : isFoil
          ? dy === -11
            ? palette.brass[3]
            : palette.brass[2]
          : dy <= -12
            ? palette.ceramic[3]
            : dy <= -10
              ? palette.ceramic[2]
              : palette.ceramic[1]
      plotter.putPixel(bx + dx, by + dy, col, by)
    }
  }

  // Angled cobalt solar panel deck mounted slightly aft
  for (let dx = -10; dx <= 1; dx++) {
    const px = bx + dx * f
    plotter.putPixel(px, by - 14, dx % 3 === 0 ? palette.solar[1] : palette.solar[0], by)
    plotter.putPixel(px, by - 15, dx % 2 === 0 ? palette.solar[1] : palette.solar[0], by)
  }

  // Tiny mossy wildflower planter tucked on the aft corner deck
  const fx = bx - f * 9
  plotter.putPixel(fx - 1, by - 16, palette.leaf[1], by)
  plotter.putPixel(fx, by - 16, palette.leaf[2], by)
  plotter.putPixel(fx + 1, by - 16, palette.leaf[3], by)
  plotter.putPixel(fx, by - 17, palette.lotusPetal[0], by)
  plotter.putPixel(fx + 1, by - 17, palette.sparkle, by)

  // Tall articulated Mastcam neck mast + panning twin-eye camera head
  const mastX = bx + f * 7
  for (let y = by - 20; y <= by - 14; y++) {
    plotter.putPixel(mastX, y, palette.ceramic[2], by)
    plotter.putPixel(mastX + f, y, palette.ceramic[0], by)
  }
  const hx = mastX + pan
  for (let dy = -23; dy <= -19; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      if (Math.abs(dx) === 4 && (dy === -23 || dy === -19)) continue
      const isEdge = Math.abs(dx) === 4 || dy === -19
      plotter.putPixel(
        hx + dx,
        by + dy,
        isEdge ? palette.ceramic[0] : dy === -23 ? palette.ceramic[3] : palette.ceramic[2],
        by,
      )
    }
  }
  // Twin glowing cyan optics
  plotter.putPixel(hx + f * 2, by - 21, palette.optic, by)
  plotter.putPixel(hx + f * 2, by - 22, palette.visor[0], by)
  plotter.putPixel(hx - f, by - 21, palette.optic, by)

  // Delicate dotted optic scan fan sweeping downward over coins
  if (scanning) {
    for (let i = 1; i <= 7; i++) {
      const sy = by - 19 + i * 2.5
      if (sy <= by) {
        plotter.putPixel(hx + f * (3 + i), sy, i % 2 === 0 ? palette.optic : palette.sparkle, by)
        if (i > 2) plotter.putPixel(hx + f * (2 + Math.floor(i * 0.5)), sy, palette.optic, by)
      }
    }
  }

  if (bot.state === 'chat' || bot.state === 'react') {
    drawPixelBubble(plotter, hx, by - 26, by, bot.glyph, palette)
  }
}

/**
 * Botanical-harmonized Spot-inspired quadruped robot dog
 * (~19 buffer px tall × 28 wide = 38×56 CSS px!) in warm glazed terracotta
 * & antiqued brass, with a tiny nodding emerald sprout on its back!
 */
export function drawRoboDog(
  plotter: PixelPlotter,
  bot: RoamingRobot,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
) {
  const bx = Math.round(bot.x)
  const by = Math.round(bot.y)
  const f = bot.facing
  const trotting = windEnabled && bot.state === 'walk'
  const playful = bot.state === 'chat' || bot.state === 'react'
  const pA = trotting ? Math.round(Math.sin(timeSec * 10.5 + bot.phase) * 2.2) : 0
  const pB = -pA
  const bob = trotting
    ? Math.abs(Math.round(Math.sin(timeSec * 10.5 + bot.phase) * 0.9))
    : playful
      ? Math.abs(Math.round(Math.sin(timeSec * 8.5) * 1.3))
      : 0
  const bow = playful ? 1 : 0
  const wag =
    windEnabled && (playful || bot.state === 'admire')
      ? Math.round(Math.sin(timeSec * 12 + bot.phase) * 1.8)
      : 0

  // 4 multi-pixel articulated legs running a clean diagonal trot gait
  const drawLeg = (hipX: number, offset: number, dark: boolean, bowY: number) => {
    for (let i = 0; i <= 8; i++) {
      const lx = hipX + (i < 4 ? offset : Math.round(offset * 0.35))
      const ly = by - i - (i >= 4 ? bob - bowY : 0)
      if (i === 0) {
        plotter.putPixel(lx, ly, palette.terracotta[0], by)
        plotter.putPixel(lx + f, ly, palette.ceramic[0], by)
      } else if (i === 4) {
        plotter.putPixel(lx, ly, palette.brass[2], by)
        plotter.putPixel(lx - f, ly, palette.brass[0], by)
      } else {
        plotter.putPixel(lx, ly, dark ? palette.terracotta[0] : palette.terracotta[2], by)
        plotter.putPixel(lx - f, ly, dark ? palette.ceramic[0] : palette.terracotta[1], by)
      }
    }
  }
  drawLeg(bx - f * 7, pA, true, 0)
  drawLeg(bx + f * 6, pB, true, bow)
  drawLeg(bx - f * 4, pB, false, 0)
  drawLeg(bx + f * 9, pA, false, bow)

  // Warm glazed terracotta & brass quadruped body (17×7 buffer px)
  for (let dy = -14; dy <= -8; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      if (Math.abs(dx) === 8 && (dy === -14 || dy === -8)) continue
      const isEdge = Math.abs(dx) === 8 || dy === -8
      const isStripe = dy === -10 && Math.abs(dx) <= 5
      const col = isEdge
        ? palette.terracotta[0]
        : isStripe
          ? palette.ceramic[0]
          : dy <= -13
            ? palette.terracotta[3]
            : dy <= -11
              ? palette.terracotta[2]
              : palette.terracotta[1]
      plotter.putPixel(bx + dx, by + dy - bob, col, by)
    }
  }

  // Tiny nodding 2-leaf emerald sprout growing right out of its back!
  drawTinySprout(plotter, bx - f, by - 14 - bob, by, wag > 0 ? 1 : 0, palette)

  // Nodding front sensor head + glowing cyan-emerald optic visor
  const hx = bx + f * 10
  const nod = playful && windEnabled ? Math.round(Math.sin(timeSec * 6.5) * 0.7) : 0
  for (let dy = -17; dy <= -11; dy++) {
    for (let dx = -2; dx <= 3; dx++) {
      if (dx === 3 && (dy === -17 || dy === -11)) continue
      const isEdge = dy === -11 || dx === -2
      plotter.putPixel(
        hx + dx * f,
        by + dy - bob + nod + bow,
        isEdge ? palette.terracotta[0] : dy <= -16 ? palette.terracotta[3] : palette.terracotta[2],
        by,
      )
    }
  }
  plotter.putPixel(hx + f * 3, by - 15 - bob + nod + bow, palette.optic, by)
  plotter.putPixel(hx + f * 3, by - 14 - bob + nod + bow, palette.optic, by)
  plotter.putPixel(hx + f * 2, by - 14 - bob + nod + bow, palette.visor[0], by)

  // Wagging rear brass tail sprig
  const tx = bx - f * 9
  plotter.putPixel(tx, by - 13 - bob, palette.brass[1], by)
  plotter.putPixel(tx - f, by - 14 - bob + wag, palette.brass[2], by)
  plotter.putPixel(tx - f * 2, by - 16 - bob + wag, palette.sparkle, by)
  plotter.putPixel(tx - f * 3, by - 16 - bob + wag, palette.leaf[3], by)

  if (bot.state === 'chat' || bot.state === 'react') {
    drawPixelBubble(plotter, hx, by - 20 - bob, by, bot.glyph, palette)
  }
}

/**
 * Walking human figure (`Mini-Cong`, ~33 buffer px tall × 14 wide = 66×28 CSS px!).
 * Warm archival shading matching the botanical plants (no harsh black outlines).
 */
export function drawKeeper(
  plotter: PixelPlotter,
  keeper: GardenKeeper,
  timeSec: number,
  windEnabled: boolean,
  palette: GardenThemePalette,
) {
  const kx = Math.round(keeper.x)
  const ky = Math.round(keeper.y)
  const f = keeper.facing
  const walking = windEnabled && keeper.state === 'walk'
  const stride = walking ? Math.round(Math.sin(timeSec * 8.5 + keeper.phase) * 2.3) : 0
  const bob = walking ? Math.abs(Math.round(Math.sin(timeSec * 8.5 + keeper.phase) * 0.9)) : 0
  const lean = keeper.state === 'water' || keeper.state === 'tinker' ? f : 0

  const [hair, skin, skinShade, jacketDark, jacketLight, pants, canCol, dropCol] = palette.keeper

  // Two-leg walking stride (11 buffer px tall trousers + crisp sneakers)
  for (let i = 0; i <= 10; i++) {
    const lFoot = i < 5 ? -stride : -Math.round(stride * 0.3)
    const rFoot = i < 5 ? stride : Math.round(stride * 0.3)
    if (i <= 1) {
      for (let dx = -1; dx <= 2; dx++) {
        plotter.putPixel(kx - 2 + lFoot + dx * f, ky - i, palette.ceramic[3], ky)
        plotter.putPixel(kx + 2 + rFoot + dx * f, ky - i, palette.ceramic[2], ky)
      }
    } else {
      plotter.putPixel(kx - 2 + lFoot, ky - i, pants, ky)
      plotter.putPixel(kx - 1 + lFoot, ky - i, pants, ky)
      plotter.putPixel(kx + 2 + rFoot, ky - i, pants, ky)
      plotter.putPixel(kx + 3 + rFoot, ky - i, palette.ceramic[0], ky)
    }
  }

  // Prussian studio overshirt over cream tee
  const tBot = ky - 11 - bob
  const tTop = tBot - 9
  for (let y = tTop; y <= tBot; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      if (Math.abs(dx) === 4 && y === tTop) continue
      const isTee = Math.abs(dx - f) <= 1 && y >= tTop && y <= tBot - 1
      const col = isTee ? palette.ceramic[3] : dx * f > 0 ? jacketLight : jacketDark
      plotter.putPixel(kx + dx + lean, y, col, ky)
    }
  }

  // Sculpted head (warm skin + dark-ink hair cap + friendly eye)
  const hBot = tTop - 1
  const hTop = hBot - 9
  for (let y = hTop; y <= hBot; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      if (Math.abs(dx) === 4 && (y === hTop || y === hBot)) continue
      const isHair =
        y <= hTop + 2 || (y === hTop + 3 && dx * f < -1) || (dx * f <= -3 && y <= hTop + 5)
      const isEye = y === hTop + 5 && dx === f * 2
      const col = isHair ? hair : isEye ? hair : dx * f < 0 ? skinShade : skin
      plotter.putPixel(kx + dx + lean, y, col, ky)
    }
  }
  // Soft hair highlight pixel
  plotter.putPixel(kx - f + lean, hTop + 1, palette.ceramic[1], ky)

  if (keeper.state === 'water') {
    // Extended arm holding burnished brass watering can (7×5 buffer px)
    const cx = kx + f * 6 + lean
    const cy = tTop + 3
    for (let i = 0; i <= 2; i++) {
      plotter.putPixel(cx - f * i, cy, jacketLight, ky)
    }
    for (let dy = -1; dy <= 3; dy++) {
      for (let dx = 0; dx <= 5; dx++) {
        const edge = dy === 3 || dx === 5
        plotter.putPixel(
          cx + dx * f,
          cy + dy,
          edge ? palette.brass[0] : dy < 1 ? palette.brass[3] : canCol,
          ky,
        )
      }
    }
    // Long spout angled toward blooms
    plotter.putPixel(cx + f * 6, cy + 1, canCol, ky)
    plotter.putPixel(cx + f * 7, cy + 1, palette.brass[3], ky)
    plotter.putPixel(cx + f * 8, cy + 2, canCol, ky)

    // 6 arching sky-blue water droplets & splash
    const ox = cx + f * 9
    for (let i = 0; i < 6; i++) {
      const t = windEnabled ? (timeSec * 2.8 + i / 6) % 1 : i / 6
      const dx = Math.round(t * 7) * f
      const dy = Math.round(t * t * (ky - cy - 1))
      plotter.putPixel(ox + dx, cy + 2 + dy, dropCol, ky)
    }
    if (!windEnabled || Math.sin(timeSec * 9) > 0) {
      plotter.putPixel(ox + f * 6, ky - 1, dropCol, ky)
      plotter.putPixel(ox + f * 8, ky - 1, dropCol, ky)
    }
  } else if (keeper.state === 'tinker') {
    const mov = windEnabled ? Math.round(Math.sin(timeSec * 4.8)) : 0
    plotter.putPixel(kx + f * 5 + lean, tTop + 2 + mov, jacketLight, ky)
    plotter.putPixel(kx + f * 6 + lean, tTop + 1 + mov, skin, ky)
    drawPixelBubble(plotter, kx + lean, hTop - 3, ky, 'chart', palette)
  } else if (keeper.state === 'chat' || keeper.state === 'wave') {
    const wave = windEnabled ? Math.round(Math.sin(timeSec * 6.5)) : 0
    plotter.putPixel(kx + f * 5, tTop + 1, jacketLight, ky)
    plotter.putPixel(kx + f * 6, tTop - 1 + wave, jacketLight, ky)
    plotter.putPixel(kx + f * 6, tTop - 2 + wave, skin, ky)
    drawPixelBubble(plotter, kx, hTop - 3, ky, keeper.glyph, palette)
  } else {
    plotter.putPixel(kx - f * 5, tTop + 3 - Math.round(stride * 0.5), jacketDark, ky)
    plotter.putPixel(kx + f * 5, tTop + 3 + Math.round(stride * 0.5), jacketLight, ky)
  }
}
