export type SpecimenSpecies =
  | 'quant-bloom'
  | 'tread-bot'
  | 'coin-lotus'
  | 'bot-sprout'
  | 'laurel-crown'
  | 'folio-bloom'

export type AmbientKind = 'tuft' | 'coin-btc' | 'coin-eth' | 'coin-sol'

export type RobotArchetype = 'humanoid' | 'mars-rover' | 'robo-dog'

export type GardenCategory = 'all' | 'quant' | 'ai-bots' | 'chain' | 'writing'

export type RobotState = 'walk' | 'admire' | 'scan' | 'chat' | 'react'

export type KeeperState = 'walk' | 'water' | 'tinker' | 'chat' | 'wave'

export type BubbleGlyph = 'heart' | 'spark' | 'chart' | 'scan' | 'dots'

export interface GardenItem {
  id: string
  title: string
  meta: string
  category: Exclude<GardenCategory, 'all'>
  species: SpecimenSpecies
  date?: string
  metric?: string
  featured?: boolean
  href?: string
  external?: boolean
  drawerId?: string
}

export interface HeadPos {
  x: number
  y: number
  top: number
}

export interface PixelPlotter {
  putPixel: (x: number, y: number, color: number, baseY: number) => void
}

export interface GrassBlade {
  ox: number
  oy: number
  len: number
  lean: number
  delay: number
  tone: number
  wide: boolean
}

export interface StemLeaf {
  at: number
  side: 1 | -1
  len: number
  width: number
  rest: number
}

export interface GardenSpecimen {
  x: number
  y: number
  species: SpecimenSpecies | AmbientKind
  id: number // -1 for ambient tufts / ground crypto coins
  featured: boolean
  start: number
  life: number
  height: number
  bend: number
  phase: number
  blades: GrassBlade[]
  leaves: StemLeaf[]
}

export interface RoamingRobot {
  id: number
  name: string
  archetype: RobotArchetype
  x: number
  y: number
  tx: number
  ty: number
  facing: 1 | -1
  speed: number
  phase: number
  state: RobotState
  timer: number
  chatPartner: boolean
  glyph: BubbleGlyph
}

export interface GardenKeeper {
  x: number
  y: number
  tx: number
  ty: number
  facing: 1 | -1
  speed: number
  phase: number
  state: KeeperState
  timer: number
  nextAction: 'water' | 'tinker' | 'chat'
  targetRobotId: number
  targetSpecimenIdx: number
  cycleStep: number
  glyph: BubbleGlyph
}

export interface FloatingBill {
  x: number
  groundY: number
  altitude: number
  vx: number
  bobAmp: number
  bobFreq: number
  phase: number
  tiltPhase: number
  scale: number
}

export type GardenInteraction =
  | { type: 'specimen'; index: number }
  | { type: 'actor'; message: string }
  | { type: 'mint'; kind: AmbientKind; message: string }

export interface GardenThemePalette {
  bg: number
  shadowNear: number
  shadowFar: number
  ink: number
  grass: [number, number, number, number, number]
  stem: [number, number, number]
  leaf: [number, number, number, number]
  rootCloud: [number, number]
  bill: [number, number, number, number, number]
  billSeal: [number, number]
  coin: [number, number, number, number, number]
  coinRune: [number, number]
  // Cohesive Solarpunk botanical materials for robots & hardware
  ceramic: [number, number, number, number] // weathered sage-ivory ceramic
  brass: [number, number, number, number] // antiqued gold-brass
  terracotta: [number, number, number, number] // glazed terracotta
  visor: [number, number] // deep pine-Prussian glass
  optic: number // warm glowing cyan/amber lens
  lotusPetal: [number, number]
  laurel: [number, number, number, number, number]
  folioPage: [number, number, number]
  folioCover: [number, number, number]
  folioRibbon: number
  sparkle: number
  btc: [number, number, number, number, number]
  eth: [number, number, number, number, number]
  sol: [number, number, number, number, number]
  chart: [number, number, number, number, number]
  wood: [number, number, number]
  solar: [number, number]
  keeper: [number, number, number, number, number, number, number, number]
  bubble: [number, number, number, number]
}
