'use client'

import { ArrowRight, Award, ExternalLink, GraduationCap, Medal, Trophy } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { GitHubIcon, HuggingFaceIcon, XIcon } from '@/components/brand-icons'
import { useTheme } from '@/components/theme-provider'
import { companies } from '@/data/companies'
import { competitiveWork } from '@/data/competitiveWork'
import { education } from '@/data/education'
import { papers } from '@/data/papers'
import { products } from '@/data/products'
import { researchLog } from '@/data/researchLog'
import { buildDetailMap, resolveDetailAlias } from './catalog'
import { HumanAILoomCard, LOOM_TOKENS, type LoomToken, LoomTokenChip } from './human-ai-loom'
import { InDepthDrawer } from './indepth-drawer'
import { InfiniteCanvas, type PositionedNode } from './infinite-canvas'
import { StudioDock } from './studio-dock'
import type { AtelierPostItem, CanvasEdgeData, StudioTab } from './types'

const SPATIAL_VIEW = '(min-width: 75rem) and (min-height: 46rem)'

const PORTALS = [
  { id: 'builder', href: '/systems', name: 'Shipped systems',
    label: '01 / Builder', description: 'Explore the tools, from a quantitative research engine to a Linux AppImage manager.' },
  { id: 'academic', href: '/academic', name: 'Papers & honors',
    label: '02 / Academic', description: 'Read the manuscripts, inspect diagrams and find citations for SAGE, LatticeBridge and Tread-Quant.' },
  { id: 'garden', href: '/garden', name: 'Pixel garden',
    label: '03 / Garden', description: 'Walk through the projects and writing in a living landscape of moss and machines.' },
]

const TRAJECTORY = [
  {
    period: '2021–2024',
    title: 'Systems foundations & light clients',
    detail:
      'B.S. in Software Engineering at UIT (VNU-HCM), focused on browser-embedded Substrate light clients, P2P verification, and finality.',
  },
  {
    period: '2025',
    title: 'Production software & bias-checked quant',
    detail:
      'Shipped ASP.NET Core / PostgreSQL / Flutter ERP modules while building zero-dependency research engines with explicit leakage traps.',
  },
  {
    period: '2026',
    title: 'Executable oracles & certified protocols',
    detail:
      'Released online GRPO post-training (Tread-Quant), post-quantum lattice folding (LatticeBridge), and TLA+-bounded consensus migration (SAGE).',
  },
]

const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/0xharryriddle', icon: GitHubIcon },
  { label: 'Hugging Face', href: 'https://huggingface.co/0xharryriddle', icon: HuggingFaceIcon },
  { label: 'X', href: 'https://x.com/0xHarryNguyenVN', icon: XIcon },
]

function ProfileLinks() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--ink-secondary)]">
      {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 hover:text-[var(--accent-primary-text)]"
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {label}
        </a>
      ))}
      <Link href="/experience" className="editorial-link inline-flex min-h-11 items-center">
        CV &amp; experience →
      </Link>
    </div>
  )
}

export function AtelierStage({
  tab,
  posts,
}: {
  tab: Exclude<StudioTab, 'garden' | 'knowledge'>
  posts: AtelierPostItem[]
}) {
  const { theme } = useTheme()
  const [spatial, setSpatial] = useState(false)
  useEffect(() => {
    const query = window.matchMedia(SPATIAL_VIEW)
    const refresh = () => setSpatial(query.matches)
    refresh()
    query.addEventListener('change', refresh)
    return () => query.removeEventListener('change', refresh)
  }, [])
  const detailMap = useMemo(() => buildDetailMap(), [])

  const [drawerId, setDrawerId] = useState<string | null>(null)
  const [fedTokenIds, setFedTokenIds] = useState<LoomToken['id'][]>([])
  const [hoveringDropZone, setHoveringDropZone] = useState(false)

  const openDetail = useCallback(
    (rawId: string) => {
      const resolved = resolveDetailAlias(rawId, detailMap)
      if (resolved) setDrawerId(resolved)
    },
    [detailMap],
  )

  const feedToken = useCallback((tokenId: LoomToken['id']) => {
    setFedTokenIds((prev) => (prev.includes(tokenId) ? prev : [...prev, tokenId]))
  }, [])

  // Handle ?focus= and CommandPalette jumps
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const focusParam = params.get('focus')
    if (focusParam) openDetail(focusParam)

    const onWorldJump = (event: Event) => {
      const custom = event as CustomEvent<{ entityId?: string }>
      if (custom.detail?.entityId) openDetail(custom.detail.entityId)
    }
    window.addEventListener('ntc-world-jump', onWorldJump)
    return () => window.removeEventListener('ntc-world-jump', onWorldJump)
  }, [openDetail])

  const handleCanvasDragState = useCallback(
    (nodeId: string | null, _x: number, _y: number, target?: Element | null) => {
      setHoveringDropZone(!!nodeId?.startsWith('token-') && !!target?.closest('[data-loom-target]'))
    },
    [],
  )

  const handleNodeDrop = useCallback(
    (id: string, _x: number, _y: number, _el: HTMLElement | null, target?: Element | null) => {
      const token = LOOM_TOKENS.find((item) => item.id === id)
      if (!token) return false
      if (target?.closest('[data-loom-target]')) feedToken(token.id)
      // Even an unsuccessful handoff returns to its slot, never on top of a receipt.
      return true
    },
    [feedToken],
  )

  const { nodes, edges, contentBounds } = useMemo<{
    nodes: PositionedNode[]
    edges: CanvasEdgeData[]
    contentBounds: { x: number; y: number; width: number; height: number }
  }>(() => {
    if (tab === 'home') {
      const skylineSrc =
        theme === 'dark' ? '/art/saigon-skyline-ink.webp' : '/art/saigon-skyline-cream.webp'

      const tokenTop = fedTokenIds.length === 3 ? 396 : fedTokenIds.length === 2 ? 304 : 252
      const homeNodes: PositionedNode[] = [
        {
          id: 'portrait-builder',
          x: 60,
          y: 62,
          tilt: -2,
          draggable: true,
          zIndex: 4,
          content: (
            <figure className="w-24 -rotate-2 rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-1.5 shadow-sm sm:w-[210px] sm:rotate-0 sm:p-2.5">
              <Image
                src="/sprites/portrait-builder.webp"
                alt="Pixel portrait of Nguyen Thai Cong"
                width={190}
                height={190}
                unoptimized
                className="pixelated h-auto w-full rounded-md bg-[var(--bg-recess)]"
              />
              <figcaption className="mt-2 hidden font-mono text-xs text-[var(--ink-muted)] sm:block">
                Ho Chi Minh City, Vietnam
              </figcaption>
            </figure>
          ),
        },
        {
          id: 'home-manifesto',
          width: 492,
          x: 330,
          y: 56,
          content: (
            <section className="max-w-[32rem]">
              <p className="font-mono text-[13px] text-[var(--accent-primary-text)]">
                0xharryriddle · Builder &amp; independent researcher
              </p>
              <h1 className="mt-3 font-serif text-[clamp(2.5rem,6vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em]">
                Nguyen Thai Cong
              </h1>
              <p className="mt-3 font-serif text-2xl italic leading-tight text-[var(--ink-secondary)]">
                Maximize human potential
              </p>
              <p className="mt-5 text-[17px] leading-[1.65] text-[var(--ink-secondary)]">
                I build trading engines, train coding agents and study distributed protocols.
                I want to know where AI can multiply human effort, and how to check its work.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 text-base font-medium text-[var(--accent-primary-text)]">
                <Link href="/systems" className="group inline-flex min-h-11 items-center gap-2">
                  Explore projects <ArrowRight className="folio-arrow h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/blog" className="editorial-link inline-flex min-h-11 items-center">
                  Writing ({posts.length})
                </Link>
                <Link href="/knowledge" className="editorial-link inline-flex min-h-11 items-center">
                  Knowledge vault
                </Link>
              </div>
              <div className="mt-2 border-t border-[var(--hairline-strong)] pt-2">
                <ProfileLinks />
              </div>
            </section>
          ),
        },
        ...PORTALS.map((portal, index) => ({
          id: 'portal-' + portal.id,
          x: 42 + index * 416,
          y: 544,
          tilt: [0.8, 0, -0.8][index],
          zIndex: 3,
          content: (
            <Link
              href={portal.href}
              className="group block h-full rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent-primary)]"
            >
              <p className="font-mono text-xs text-[var(--accent-primary-text)]">{portal.label}</p>
              <h2 className="mt-2 flex items-center justify-between gap-2 font-serif text-2xl font-medium leading-tight">
                {portal.name}
                <ArrowRight className="folio-arrow h-4 w-4 shrink-0" aria-hidden="true" />
              </h2>
              <p className="mt-2 text-base leading-[1.5] text-[var(--ink-secondary)]">
                {portal.description}
              </p>
            </Link>
          ),
          width: 380,
        })),
        {
          id: 'loom-companion',
          x: 864,
          y: 52,
          width: 396,
          zIndex: 5,
          content: (
            <HumanAILoomCard
              fedIds={fedTokenIds}
              hoverActive={hoveringDropZone}
              onInspectDetail={openDetail}
              onReset={() => setFedTokenIds([])}
            />
          ),
        },
        ...LOOM_TOKENS.map((token, index) => ({
          id: token.id,
          x: index === 2 ? 966 : 864 + 204 * index,
          y: tokenTop + (index === 2 ? 66 : 0),
          width: 192,
          tilt: index === 1 ? 1.5 : -1,
          draggable: !fedTokenIds.includes(token.id),
          zIndex: 8,
          content: (
            <LoomTokenChip
              token={token}
              fed={fedTokenIds.includes(token.id)}
              onActivate={feedToken}
            />
          ),
        })),
        {
          id: 'saigon-plate',
          x: 36,
          y: 344,
          width: 252,
          content: (
            <figure className="max-w-[21rem]">
              <Image
                src={skylineSrc}
                alt="Copperplate study of Ho Chi Minh City skyline"
                width={300}
                height={120}
                unoptimized
                className="h-auto w-full rounded-md object-contain contrast-[1.08] mix-blend-multiply dark:mix-blend-screen"
              />
              <figcaption className="mt-2 font-mono text-xs text-[var(--ink-muted)]">
                Saigon · 10.78°N 106.70°E
              </figcaption>
            </figure>
          ),
        },
      ]

      const homeEdges: CanvasEdgeData[] = PORTALS.map((portal) => ({
        id: 'e-manifesto-' + portal.id,
        fromNode: 'home-manifesto',
        toNode: 'portal-' + portal.id,
        fromSide: 'bottom',
        toSide: 'top',
      }))

      return {
        nodes: homeNodes,
        edges: homeEdges,
        contentBounds: { x: 20, y: 26, width: 1260, height: 712 },
      }
    }

    if (tab === 'builder') {
      const positions: Record<string, [number, number, number]> = {
        vietquant: [42, 54, -1],
        'lattice-bridge': [42, 408, 1],
        sage: [366, 448, 0],
        appimagectl: [690, 448, -0.8],
        'tread-quant': [1018, 54, 1],
        'hermes-pmxt': [1018, 408, -1],
      }

      const builderNodes: PositionedNode[] = [
        {
          id: 'b-hub',
          x: 458,
          y: 248,
          width: 438,
          zIndex: 2,
          content: (
            <section className={spatial ? 'text-center' : ''}>
              <p className="font-mono text-[13px] text-[var(--accent-primary-text)]">
                Industrial Builder · {products.length} public systems
              </p>
              <h1 className="mt-2 font-serif text-[2.5rem] font-medium leading-[1.08] tracking-[-0.03em]">
                What I’ve built
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
                Open a project for design notes, results and code.
                {spatial ? ' Drag cards to rearrange them.' : null}
              </p>
            </section>
          ),
        },
        {
          id: 'b-roots',
          x: 484,
          y: 35,
          width: 386,
          draggable: true,
          zIndex: 3,
          content: (
            <div className="rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-xl font-medium text-[var(--ink-primary)]">
                  Experience &amp; Roots
                </h2>
                <Link
                  href="/experience"
                  className="editorial-link inline-flex min-h-11 items-center font-mono text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  Full CV →
                </Link>
              </div>
              <div className="mt-1 space-y-3">
                {companies.map((c) => (
                  <div key={c.id} className="flex items-center gap-2.5">
                    {c.logo ? (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border border-[#0b121e]/12 bg-white p-1">
                        <Image
                          src={c.logo}
                          alt=""
                          width={20}
                          height={20}
                          unoptimized
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[var(--ink-primary)]">
                        {c.name}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {c.role}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {c.startDate.slice(0, 4)}–{c.endDate ? c.endDate.slice(0, 4) : 'Now'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ),
        },
        ...products.map((p) => {
          const [x, y, tilt] = positions[p.slug]
          const image = p.screenshot || p.artwork
          const metric = p.metrics[0]
          return {
            id: 'sys-' + p.slug,
            x, y, tilt,
            width: 288,
            draggable: true,
            zIndex: 4,
            content: (
              <button
                type="button"
                onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true })
                  openDetail('sys-' + p.slug)
                }}
                className="press-target group block h-full w-full overflow-hidden rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--accent-primary)]"
              >
                {image ? (
                  <div className={spatial ? 'h-[138px]' : 'aspect-video'}>
                    <Image
                      src={image}
                      alt={p.name + (p.screenshot ? ' screenshot' : ' illustration')}
                      width={560}
                      height={315}
                      unoptimized
                      className="gallery-plate-img h-full w-full border-b border-[var(--hairline)] object-cover object-left-top"
                    />
                  </div>
                ) : null}
                <div className="px-4 py-3.5">
                  <div className="flex items-baseline justify-between gap-2 font-mono text-[11.5px] tabular-nums text-[var(--ink-muted)]">
                    <span>{p.code}</span>
                    {metric ? <span className="text-right">{metric.label}: {metric.value}</span> : null}
                  </div>
                  <h2 className="mt-1.5 flex items-center justify-between gap-2 font-serif text-2xl font-medium leading-tight group-hover:text-[var(--accent-primary-text)]">
                    {p.name}
                    <ArrowRight className="folio-arrow h-4 w-4" aria-hidden="true" />
                  </h2>
                  <p className="mt-1.5 text-base leading-[1.4] text-[var(--ink-secondary)]">
                    {p.tagline}
                  </p>
                </div>
              </button>
            ),
          }
        }),
      ]

      const builderEdges: CanvasEdgeData[] = [
        {
          id: 'be-1a',
          fromNode: 'sys-vietquant',
          toNode: 'b-roots',
          fromSide: 'right',
          toSide: 'left',
          toEnd: 'none',
        },
        {
          id: 'be-1b',
          fromNode: 'b-roots',
          toNode: 'sys-tread-quant',
          fromSide: 'right',
          toSide: 'left',
          toEnd: 'none',
        },
        {
          id: 'be-2',
          fromNode: 'sys-vietquant',
          toNode: 'b-hub',
          fromSide: 'right',
          toSide: 'left',
          toEnd: 'none',
        },
        {
          id: 'be-3',
          fromNode: 'sys-tread-quant',
          toNode: 'b-hub',
          fromSide: 'left',
          toSide: 'right',
          toEnd: 'none',
        },
        {
          id: 'be-4',
          fromNode: 'sys-lattice-bridge',
          toNode: 'sys-sage',
          fromSide: 'right',
          toSide: 'left',
        },
        {
          id: 'be-5',
          fromNode: 'b-hub',
          toNode: 'sys-hermes-pmxt',
          fromSide: 'right',
          toSide: 'left',
          toEnd: 'none',
        },
        {
          id: 'be-6',
          fromNode: 'b-hub',
          toNode: 'sys-appimagectl',
          fromSide: 'bottom',
          toSide: 'top',
          toEnd: 'none',
        },
      ]

      return {
        nodes: builderNodes,
        edges: builderEdges,
        contentBounds: { x: 24, y: 20, width: 1300, height: 764 },
      }
    }

    if (tab === 'academic') {
      const uit = education[0]
      const honorItems = [
        {
          id: 'honor-santa',
          title: competitiveWork[0]?.name.split('—')[0].trim() ?? 'Kaggle Santa 2026',
          meta: competitiveWork[0]?.metric ?? '126,867 instructions',
          sub: '47 accepted · Program synthesis',
          icon: Trophy,
        },
        {
          id: 'honor-halo',
          title: competitiveWork[1]?.name ?? 'White Circle Halo',
          meta: competitiveWork[1]?.metric ?? '+7.8 pp vs raw',
          sub: 'Post-training · Tread-Quant',
          icon: Award,
        },
        {
          id: 'honor-viettel',
          title: competitiveWork[2]?.name.split('—')[0].trim() ?? 'Viettel AI Task 2',
          meta: competitiveWork[2]?.metric ?? '42.2965 score',
          sub: 'Clinical NLP · Zero-dep stdlib',
          icon: Medal,
        },
        {
          id: 'honor-uit',
          title: uit?.degree ?? 'B.S. Software Engineering',
          meta: '2021–2025',
          sub: 'UIT (VNU-HCM) · Light-client thesis',
          icon: GraduationCap,
        },
      ]

      const academicNodes: PositionedNode[] = [
        {
          id: 'ac-bio',
          x: 36,
          y: 36,
          width: 430,
          zIndex: 3,
          content: (
            <section className={spatial ? 'rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5' : ''}>
              <div className="flex items-center gap-4">
                <Image
                  src="/sprites/portrait-scholar.webp"
                  alt="Pixel portrait of Nguyen Thai Cong in scholar glasses"
                  width={64}
                  height={64}
                  unoptimized
                  className="pixelated h-16 w-16 shrink-0 rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-recess)]"
                />
                <div>
                  <p className="font-mono text-xs text-[var(--accent-primary-text)]">Scholar&apos;s study</p>
                  <h1 className="mt-1 font-serif text-[1.875rem] font-medium leading-[1.08] tracking-[-0.025em]">
                    Nguyen Thai Cong
                  </h1>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">0xharryriddle · Ho Chi Minh City</p>
                </div>
              </div>
              <p className="mt-4 text-base leading-[1.55] text-[var(--ink-secondary)]">
                I’m an independent researcher and systems builder. I study how to verify the work
                of AI agents and distributed protocols, from bias checks in trading research to
                certified consensus boundaries.
              </p>
              <div className="mt-3 border-t border-[var(--hairline)] pt-1">
                <ProfileLinks />
              </div>
            </section>
          ),
        },
        {
          id: 'ac-trajectory',
          x: 36,
          width: 430,
          y: 368,
          draggable: true,
          zIndex: 3,
          content: (
            <section className="rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
              <h2 className="font-serif text-2xl font-medium text-[var(--ink-primary)]">
                Research Trajectory
              </h2>
              <ol className="mt-3.5 space-y-3 border-l border-[var(--hairline-strong)] pl-4">
                {TRAJECTORY.map((era) => (
                  <li key={era.period} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-[var(--accent-primary)]"
                    />
                    <p className="font-mono text-xs tabular-nums text-[var(--accent-primary-text)]">
                      {era.period}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--ink-primary)]">{era.title}</h3>
                    <p className="mt-0.5 text-[15px] leading-[1.4] text-[var(--ink-secondary)]">
                      {era.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ),
        },
        ...papers.map((paper, idx) => ({
          id: 'paper-' + paper.id,
          x: 498,
          y: 36 + idx * 256,
          width: 438,
          draggable: true,
          zIndex: 4,
          content: (
            <button
              type="button"
              onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true })
                  openDetail('paper-' + paper.id)
                }}
              className="press-target group block w-full overflow-hidden rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--accent-primary)]"
            >
              <div className={spatial ? 'h-20' : 'h-36'}>
                <Image
                  src={paper.figure}
                  alt={paper.title + ' figure'}
                  width={410}
                  height={110}
                  unoptimized
                  className="h-full w-full border-b border-[var(--hairline)] bg-[#FCFBF8] object-contain p-2"
                />
              </div>
              <div className="space-y-1.5 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-x-2 font-mono text-xs text-[var(--accent-primary-text)]">
                  <span>{paper.status.split(' · ')[0]}</span>
                  <span>Abstract · BibTeX →</span>
                </div>
                <h2 className="font-serif text-lg font-medium leading-[1.2] group-hover:text-[var(--accent-primary-text)]">
                  {paper.title}
                </h2>
                <p className="text-sm leading-tight text-[var(--ink-secondary)]">
                  {paper.authors.join(', ')} · {paper.year}
                </p>
                <p className="text-[13px] leading-tight text-[var(--ink-muted)]">{paper.venue}</p>
              </div>
            </button>
          ),
        })),
        {
          id: 'ac-honors',
          x: 968,
          y: 36,
          width: 354,
          zIndex: 3,
          content: (
            <section>
              <h2 className="mb-3 font-serif text-2xl font-medium text-[var(--ink-primary)]">
                Wall of Honors &amp; Degrees
              </h2>
              <div className="space-y-2.5">
                {honorItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true })
                  openDetail(item.id)
                }}
                      className="press-target flex w-full items-start gap-3 rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-3 text-left hover:border-[var(--accent-primary)]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[var(--hairline)] bg-[var(--bg-recess)] text-[var(--accent-primary-text)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-serif text-lg font-medium leading-tight text-[var(--ink-primary)]">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-[13px] text-[var(--ink-secondary)]">
                          {item.sub}
                        </span>
                        <span className="mt-1 block font-mono text-xs font-medium tabular-nums text-[var(--accent-primary-text)]">
                          {item.meta}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          ),
        },
        {
          id: 'ac-log',
          x: 968,
          y: 508,
          width: 354,
          zIndex: 3,
          content: (
            <section className="rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-medium">Research log</h2>
                <Link href="/garden" className="editorial-link inline-flex min-h-11 items-center font-mono text-xs">
                  Garden →
                </Link>
              </div>
              <ul className="divide-y divide-[var(--hairline)]">
                {researchLog.slice(0, spatial ? 3 : researchLog.length).map((entry) => (
                  <li key={entry.date + entry.title} className="py-2">
                    <time className="block font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {entry.date}
                    </time>
                    <p className="mt-0.5 text-[15px] leading-snug">
                      {entry.href ? (
                        <a href={entry.href} className="editorial-link">{entry.title}</a>
                      ) : entry.title}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ),
        },
      ]

      const academicEdges: CanvasEdgeData[] = [
        {
          id: 'ae-1',
          fromNode: 'ac-bio',
          toNode: 'paper-sage-2026',
          fromSide: 'right',
          toSide: 'left',
          toEnd: 'none',
        },
        {
          id: 'ae-2',
          fromNode: 'ac-trajectory',
          toNode: 'paper-tread-quant-2026',
          fromSide: 'right',
          toSide: 'left',
          toEnd: 'none',
        },
        {
          id: 'ae-3',
          fromNode: 'paper-sage-2026',
          toNode: 'ac-honors',
          fromSide: 'right',
          toSide: 'left',
        },
        {
          id: 'ae-4',
          fromNode: 'paper-tread-quant-2026',
          toNode: 'ac-log',
          fromSide: 'right',
          toSide: 'left',
          toEnd: 'none',
        },
      ]

      return {
        nodes: academicNodes,
        edges: academicEdges,
        contentBounds: { x: 24, y: 24, width: 1316, height: 788 },
      }
    }

    // The same acts form a horizontal chronicle or a vertical reading sequence.
    const storyNodes: PositionedNode[] = [
      {
        id: 'st-intro',
        x: 36,
        width: 348,
        y: 158,
        zIndex: 3,
        content: (
          <section>
            <p className="font-mono text-[13px] text-[var(--accent-primary-text)]">
              Story · A short chronicle
            </p>
            <h1 className="mt-2 font-serif text-[2.45rem] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
              Mastering AI as a new industrial loom
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
              The steam engine did not replace human ambition; it multiplied what a single
              craftsperson could build.
              {spatial ? ' Scroll or use the left and right arrows to follow the story.' : null}
            </p>
          </section>
        ),
      },
      {
        id: 'st-act1',
        x: 448,
        width: 320,
        y: 56,
        tilt: -1,
        draggable: true,
        zIndex: 3,
        content: (
          <article className="rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[13px] text-[var(--accent-cobalt)]">Act I · 2021–2024</p>
            <h2 className="mt-1 font-serif text-2xl leading-tight font-medium text-[var(--ink-primary)]">
              Verify, don&apos;t assume
            </h2>
            <div className="mt-3 flex h-[144px] items-center justify-center overflow-hidden rounded-[7px] border border-[var(--hairline)] bg-[#FCFBF8] p-2">
              <Image
                src="/figures/lattice-bridge.svg"
                alt="LatticeBridge architecture diagram"
                width={280}
                height={110}
                unoptimized
                className="h-full w-auto object-contain"
              />
            </div>
            <p className="mt-3 text-base leading-[1.55] text-[var(--ink-secondary)]">
              Studying software engineering at UIT (VNU-HCM) and building browser-embedded Substrate
              light clients taught a lasting rule: trust is weakest wherever verification stops.
            </p>
          </article>
        ),
      },
      {
        id: 'st-act2',
        x: 832,
        width: 320,
        y: 134,
        tilt: 1,
        draggable: true,
        zIndex: 3,
        content: (
          <article className="rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[13px] text-[var(--accent-primary-text)]">
              Act II · 2025
            </p>
            <h2 className="mt-1 font-serif text-2xl leading-tight font-medium text-[var(--ink-primary)]">
              Leverage arrives at once
            </h2>
            <div className="mt-3 h-[144px] overflow-hidden rounded-[7px] border border-[var(--hairline)] bg-[var(--bg-recess)]">
              <Image
                src="/art/plate-vietquant.webp"
                alt="VietQuant print illustration"
                width={300}
                height={150}
                unoptimized
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-3 text-base leading-[1.55] text-[var(--ink-secondary)]">
              Shipping production ERP software while modern coding agents matured made one risk
              unmistakable: AI accelerates both good architecture and silent look-ahead mistakes at
              the same speed.
            </p>
          </article>
        ),
      },
      {
        id: 'st-act3',
        x: 1216,
        width: 320,
        y: 56,
        tilt: -0.8,
        draggable: true,
        zIndex: 3,
        content: (
          <article className="rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[13px] text-[var(--signal-pass)]">Act III · 2026</p>
            <h2 className="mt-1 font-serif text-2xl leading-tight font-medium text-[var(--ink-primary)]">
              Befriending AI with oracles
            </h2>
            <div className="mt-3 flex h-[144px] items-center justify-center overflow-hidden rounded-[7px] border border-[var(--hairline)] bg-[#FCFBF8] p-2">
              <Image
                src="/figures/tread-quant.svg"
                alt="Tread-Quant GRPO verification diagram"
                width={280}
                height={110}
                unoptimized
                className="h-full w-auto object-contain"
              />
            </div>
            <p className="mt-3 text-base leading-[1.55] text-[var(--ink-secondary)]">
              Today I pair AI collaborators with deterministic harnesses — 15 leakage traps in
              VietQuant, executable counterfactual oracles in Tread-Quant, and TLA+ boundaries in
              SAGE — so curiosity stays bold while evidence stays honest.
            </p>
          </article>
        ),
      },
      {
        id: 'st-garden',
        x: 1598,
        width: 244,
        y: 186,
        zIndex: 3,
        content: (
          <div className="space-y-3">
            <Link
              href="/garden"
              className="press-target group block rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
            >
              <p className="font-mono text-[13px] text-[var(--signal-pass)]">Next room</p>
              <h2 className="mt-1 font-serif text-2xl leading-tight font-medium text-[var(--ink-primary)]">
                The pixel garden
              </h2>
              <p className="mt-1.5 text-base leading-[1.55] text-[var(--ink-secondary)]">
                Watch every blog, system, and experiment bloom out of blank archival paper.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[13px] text-[var(--accent-primary-text)]">
                <span>Open garden</span>
                <ArrowRight className="folio-arrow h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
            <Link
              href="/blog"
              className="press-target flex items-center justify-between rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-[13px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
            >
              <span>Writing ({posts.length})</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        ),
      },
    ]

    const storyEdges: CanvasEdgeData[] = [
      { id: 'se-1', fromNode: 'st-intro', toNode: 'st-act1', fromSide: 'right', toSide: 'left' },
      { id: 'se-2', fromNode: 'st-act1', toNode: 'st-act2', fromSide: 'right', toSide: 'left' },
      { id: 'se-3', fromNode: 'st-act2', toNode: 'st-act3', fromSide: 'right', toSide: 'left' },
      { id: 'se-4', fromNode: 'st-act3', toNode: 'st-garden', fromSide: 'right', toSide: 'left' },
    ]

    return {
      nodes: storyNodes,
      edges: storyEdges,
      contentBounds: { x: 16, y: 36, width: 1850, height: 616 },
    }
  }, [fedTokenIds, feedToken, hoveringDropZone, openDetail, posts.length, spatial, tab, theme])

  const activeDetail = drawerId ? (detailMap[drawerId] ?? null) : null

  function editorialView() {
    const content = Object.fromEntries(nodes.map(({ id, content }) => [id, content]))
    if (tab === 'home') {
      return (
        <>
          <header className="grid items-start gap-6 md:grid-cols-[210px_1fr] md:gap-10">
            {content['portrait-builder']}
            {content['home-manifesto']}
          </header>
          <section aria-label="Explore the studio" className="grid gap-4 lg:grid-cols-3">
            {PORTALS.map(({ id }) => <div key={id}>{content['portal-' + id]}</div>)}
          </section>
          <div className="grid items-start gap-4 border-t border-[var(--hairline-strong)] pt-6 md:grid-cols-[1fr_14rem]">
            {content['loom-companion']}
            <div className="grid gap-2 sm:grid-cols-3 md:grid-cols-1">
              {LOOM_TOKENS.map(({ id }) => <div key={id}>{content[id]}</div>)}
            </div>
          </div>
          <div className="mx-auto">{content['saigon-plate']}</div>
        </>
      )
    }
    if (tab === 'builder') {
      return (
        <>
          <div className="grid items-center gap-6 md:grid-cols-2">
            {content['b-hub']}
            {content['b-roots']}
          </div>
          <section aria-label="Projects" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map(({ slug }) => <div key={slug}>{content['sys-' + slug]}</div>)}
          </section>
        </>
      )
    }
    if (tab === 'academic') {
      return (
        <>
          <div className="max-w-2xl">{content['ac-bio']}</div>
          <section className="border-t border-[var(--hairline-strong)] pt-6">
            <h2 className="mb-4 font-serif text-3xl">Manuscripts</h2>
            <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
              {papers.map(({ id }) => <div key={id}>{content['paper-' + id]}</div>)}
            </div>
          </section>
          <div className="grid items-start gap-6 md:grid-cols-2">
            {content['ac-trajectory']}
            {content['ac-honors']}
          </div>
          {content['ac-log']}
        </>
      )
    }
    return (
      <div className="mx-auto grid max-w-2xl gap-6">
        {nodes.map((node) => <div key={node.id}>{node.content}</div>)}
      </div>
    )
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <main id="main-content" tabIndex={-1}>
        {spatial ? (
          <InfiniteCanvas
            nodes={nodes}
            edges={edges}
            contentBounds={contentBounds}
            onCanvasDragState={tab === 'home' ? handleCanvasDragState : undefined}
            onNodeDrop={tab === 'home' ? handleNodeDrop : undefined}
            wheelAxis={tab === 'story' ? 'horizontal' : undefined}
          />
        ) : (
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-5 pb-[calc(9rem+env(safe-area-inset-bottom))] pt-7 [overflow-wrap:anywhere] sm:gap-10 sm:px-8 sm:pb-[calc(7rem+env(safe-area-inset-bottom))] sm:pt-12 lg:px-12 [&_a]:scroll-mb-32 [&_button]:scroll-mb-32">
            {editorialView()}
          </div>
        )}
      </main>

      <InDepthDrawer detail={activeDetail} onClose={() => setDrawerId(null)} />
      <StudioDock activeTab={tab} />
    </div>
  )
}
