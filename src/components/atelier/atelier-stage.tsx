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

const COMPANION_DROP_BOUNDS = { x0: 880, x1: 1280, y0: 20, y1: 360 }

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

export function AtelierStage({
  tab,
  posts,
}: {
  tab: Exclude<StudioTab, 'garden' | 'knowledge'>
  posts: AtelierPostItem[]
}) {
  const { theme } = useTheme()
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
    (nodeId: string | null, wx: number, wy: number) => {
      if (tab !== 'home' || !nodeId?.startsWith('token-')) {
        if (hoveringDropZone) setHoveringDropZone(false)
        return
      }
      const inside =
        wx >= COMPANION_DROP_BOUNDS.x0 &&
        wx <= COMPANION_DROP_BOUNDS.x1 &&
        wy >= COMPANION_DROP_BOUNDS.y0 &&
        wy <= COMPANION_DROP_BOUNDS.y1
      if (inside !== hoveringDropZone) setHoveringDropZone(inside)
    },
    [hoveringDropZone, tab],
  )

  const handleNodeDrop = useCallback(
    (nodeId: string, wx: number, wy: number) => {
      setHoveringDropZone(false)
      if (tab !== 'home' || !nodeId.startsWith('token-')) return
      const inside =
        wx >= COMPANION_DROP_BOUNDS.x0 &&
        wx <= COMPANION_DROP_BOUNDS.x1 &&
        wy >= COMPANION_DROP_BOUNDS.y0 &&
        wy <= COMPANION_DROP_BOUNDS.y1
      if (inside) feedToken(nodeId as LoomToken['id'])
    },
    [feedToken, tab],
  )

  const { nodes, edges, contentBounds } = useMemo<{
    nodes: PositionedNode[]
    edges: CanvasEdgeData[]
    contentBounds: { x: number; y: number; width: number; height: number }
  }>(() => {
    if (tab === 'home') {
      const skylineSrc =
        theme === 'dark' ? '/art/saigon-skyline-ink.webp' : '/art/saigon-skyline-cream.webp'

      const homeNodes: PositionedNode[] = [
        {
          id: 'portrait-builder',
          x: 64,
          y: 58,
          tilt: -2,
          draggable: true,
          zIndex: 4,
          content: (
            <figure className="w-[210px] rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-2.5 shadow-[0_8px_24px_rgba(11,18,30,0.06)]">
              <div className="overflow-hidden rounded-[6px] bg-[var(--bg-recess)]">
                <Image
                  src="/sprites/portrait-builder.webp"
                  alt="Pixel portrait of Nguyen Thai Cong"
                  width={190}
                  height={190}
                  unoptimized
                  className="pixelated h-auto w-full object-cover"
                />
              </div>
              <figcaption className="mt-2 font-mono text-[10.5px] text-[var(--ink-muted)]">
                ho chi minh city · builder &amp; researcher
              </figcaption>
            </figure>
          ),
        },
        {
          id: 'home-manifesto',
          x: 368,
          y: 146,
          zIndex: 3,
          content: (
            <section className="w-[468px] px-2 py-2">
              <p className="font-mono text-[11px] text-[var(--accent-primary-text)]">
                Nguyen Thai Cong · 0xharryriddle
              </p>
              <h1 className="mt-3 font-serif text-[3.1rem] font-medium leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)]">
                Maximize human potential
              </h1>
              <p className="mt-4 text-[1rem] leading-[1.68] text-[var(--ink-secondary)]">
                Like the industrial revolution multiplied muscle, mastering and befriending AI
                multiplies human thought. I build quantitative trading engines, post-trained coding
                agents, and formally bounded protocols where every claim stays anchored to
                replayable evidence.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press-target inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  )
                })}
                <Link
                  href="/experience"
                  className="editorial-link ml-1 font-mono text-[11px] text-[var(--ink-muted)]"
                >
                  CV &amp; experience →
                </Link>
                <Link
                  href="/knowledge"
                  className="editorial-link ml-1 font-mono text-[11px] text-[var(--ink-muted)]"
                >
                  Knowledge vault →
                </Link>
              </div>
            </section>
          ),
        },
        {
          id: 'loom-companion',
          x: 928,
          y: 54,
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
        {
          id: 'token-oracle',
          x: 904,
          y: 356,
          tilt: -1.5,
          draggable: true,
          zIndex: 8,
          content: (
            <LoomTokenChip
              token={LOOM_TOKENS[0]}
              fed={fedTokenIds.includes('token-oracle')}
              onActivate={feedToken}
            />
          ),
        },
        {
          id: 'token-grpo',
          x: 1082,
          y: 356,
          tilt: 1.5,
          draggable: true,
          zIndex: 8,
          content: (
            <LoomTokenChip
              token={LOOM_TOKENS[1]}
              fed={fedTokenIds.includes('token-grpo')}
              onActivate={feedToken}
            />
          ),
        },
        {
          id: 'token-tla',
          x: 994,
          y: 422,
          tilt: -1,
          draggable: true,
          zIndex: 8,
          content: (
            <LoomTokenChip
              token={LOOM_TOKENS[2]}
              fed={fedTokenIds.includes('token-tla')}
              onActivate={feedToken}
            />
          ),
        },
        {
          id: 'portal-builder',
          x: 68,
          y: 394,
          tilt: 1,
          zIndex: 3,
          content: (
            <Link
              href="/systems"
              className="group block w-[256px] rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
            >
              <p className="font-mono text-[10.5px] text-[var(--accent-primary-text)]">
                01 · Industrial Builder
              </p>
              <h2 className="mt-1 font-display text-base font-medium text-[var(--ink-primary)]">
                Shipped systems
              </h2>
              <p className="mt-1.5 text-xs leading-[1.55] text-[var(--ink-secondary)]">
                VietQuant, Tread-Quant, LatticeBridge, hermes-pmxt, appimagectl, and SAGE on an
                explorable constellation.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
                <span>Enter builder</span>
                <ArrowRight className="folio-arrow h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          ),
        },
        {
          id: 'portal-garden',
          x: 454,
          y: 554,
          zIndex: 3,
          content: (
            <Link
              href="/garden"
              className="group block w-[290px] rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
            >
              <p className="font-mono text-[10.5px] text-[var(--signal-pass)]">
                03 · Dedicated Garden
              </p>
              <h2 className="mt-1 font-display text-base font-medium text-[var(--ink-primary)]">
                Solarpunk pixel garden
              </h2>
              <p className="mt-1.5 text-xs leading-[1.55] text-[var(--ink-secondary)]">
                Moss-grown bots, quant bills, BTC/ETH/SOL coins &amp; {posts.length} notes blooming
                on blank paper.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
                <span>Visit /garden</span>
                <ArrowRight className="folio-arrow h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          ),
        },
        {
          id: 'portal-academic',
          x: 938,
          y: 516,
          tilt: -1,
          zIndex: 3,
          content: (
            <Link
              href="/academic"
              className="group block w-[280px] rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-cobalt)]"
            >
              <p className="font-mono text-[10.5px] text-[var(--accent-cobalt)]">
                02 · Scholar&apos;s Study
              </p>
              <h2 className="mt-1 font-display text-base font-medium text-[var(--ink-primary)]">
                Papers &amp; Wall of Honors
              </h2>
              <p className="mt-1.5 text-xs leading-[1.55] text-[var(--ink-secondary)]">
                SAGE, LatticeBridge, Tread-Quant diagrams, Santa 2026, Halo, Viettel AI, and BibTeX
                citations.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-primary)] group-hover:text-[var(--accent-cobalt)]">
                <span>Enter academic</span>
                <ArrowRight className="folio-arrow h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          ),
        },
        {
          id: 'saigon-plate',
          x: 74,
          y: 590,
          zIndex: 1,
          content: (
            <figure className="w-[300px] opacity-95">
              <Image
                src={skylineSrc}
                alt="Copperplate study of Ho Chi Minh City skyline"
                width={300}
                height={120}
                unoptimized
                className="h-auto w-full rounded-[6px] object-contain contrast-[1.08] mix-blend-multiply dark:mix-blend-screen"
              />
              <figcaption className="mt-1.5 font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                saigon copperplate study · 10.78°N 106.70°E
              </figcaption>
            </figure>
          ),
        },
      ]

      const homeEdges: CanvasEdgeData[] = [
        {
          id: 'e-manifesto-builder',
          fromNode: 'home-manifesto',
          toNode: 'portal-builder',
          fromSide: 'left',
          toSide: 'top',
          label: 'build',
        },
        {
          id: 'e-manifesto-garden',
          fromNode: 'home-manifesto',
          toNode: 'portal-garden',
          fromSide: 'bottom',
          toSide: 'top',
          label: 'cultivate',
        },
        {
          id: 'e-manifesto-academic',
          fromNode: 'home-manifesto',
          toNode: 'portal-academic',
          fromSide: 'right',
          toSide: 'left',
          label: 'verify',
        },
        {
          id: 'e-manifesto-loom',
          fromNode: 'home-manifesto',
          toNode: 'loom-companion',
          fromSide: 'right',
          toSide: 'left',
          toEnd: 'none',
        },
      ]

      return {
        nodes: homeNodes,
        edges: homeEdges,
        contentBounds: { x: 40, y: 36, width: 1230, height: 728 },
      }
    }

    if (tab === 'builder') {
      const bySlug = (slug: string) => products.find((p) => p.slug === slug)
      const renderSystemCard = (slug: string, widthClass = 'w-[278px]') => {
        const p = bySlug(slug)
        if (!p) return null
        return (
          <button
            type="button"
            onClick={() => openDetail(`sys-${p.slug}`)}
            className={`press-target group block ${widthClass} overflow-hidden rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] text-left shadow-[0_6px_22px_rgba(11,18,30,0.05)] transition-colors hover:border-[var(--accent-primary)]`}
          >
            {p.screenshot ? (
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-[var(--hairline)] bg-[var(--code-bg)]">
                <Image
                  src={p.screenshot}
                  alt={`${p.name} screenshot`}
                  width={560}
                  height={315}
                  unoptimized
                  className="gallery-plate-img h-full w-full object-cover object-left-top"
                />
              </div>
            ) : p.artwork ? (
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-[var(--hairline)] bg-[var(--bg-recess)]">
                <Image
                  src={p.artwork}
                  alt={`${p.name} illustration plate`}
                  width={560}
                  height={315}
                  unoptimized
                  className="gallery-plate-img h-full w-full object-cover"
                />
              </div>
            ) : null}
            <div className="p-3.5">
              <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] tabular-nums text-[var(--ink-muted)]">
                <span>{p.code}</span>
                <span>{p.metrics[0]?.value}</span>
              </div>
              <h3 className="mt-1 font-display text-[1.02rem] font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
                {p.name}
              </h3>
              <p className="mt-1 line-clamp-3 text-xs leading-[1.5] text-[var(--ink-secondary)]">
                {p.tagline}
              </p>
            </div>
          </button>
        )
      }

      const builderNodes: PositionedNode[] = [
        {
          id: 'b-hub',
          x: 472,
          y: 274,
          zIndex: 2,
          content: (
            <section className="w-[410px] text-center">
              <p className="font-mono text-[11px] text-[var(--accent-primary-text)]">
                Industrial Builder · 6 public systems
              </p>
              <h1 className="mt-2 font-serif text-[2.25rem] font-medium leading-[1.1] tracking-[-0.025em] text-[var(--ink-primary)]">
                Constellation of shipped tools
              </h1>
              <p className="mt-2.5 text-sm leading-[1.6] text-[var(--ink-secondary)]">
                Drag any card across the drafting paper, or click to inspect verified specs,
                architecture diagrams, and public source links.
              </p>
            </section>
          ),
        },
        {
          id: 'b-roots',
          x: 484,
          y: 44,
          draggable: true,
          zIndex: 3,
          content: (
            <div className="w-[386px] rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-xs font-medium text-[var(--ink-primary)]">
                  Experience &amp; Roots
                </h2>
                <Link
                  href="/experience"
                  className="font-mono text-[10.5px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  full CV →
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {companies.map((c) => (
                  <div key={c.id} className="flex items-center gap-2.5">
                    {c.logo ? (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border border-[#0b121e]/12 bg-white p-1">
                        <Image
                          src={c.logo}
                          alt={c.name}
                          width={20}
                          height={20}
                          unoptimized
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[var(--ink-primary)]">
                        {c.name}
                      </p>
                      <p className="truncate font-mono text-[10px] text-[var(--ink-muted)]">
                        {c.role}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                      {c.startDate.slice(0, 4)}–{c.endDate ? c.endDate.slice(0, 4) : 'Now'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ),
        },
        {
          id: 'sys-vietquant',
          x: 42,
          y: 78,
          tilt: -1,
          draggable: true,
          zIndex: 4,
          content: renderSystemCard('vietquant'),
        },
        {
          id: 'sys-lattice-bridge',
          x: 42,
          y: 432,
          tilt: 1,
          draggable: true,
          zIndex: 4,
          content: renderSystemCard('lattice-bridge'),
        },
        {
          id: 'sys-sage',
          x: 374,
          y: 498,
          draggable: true,
          zIndex: 4,
          content: renderSystemCard('sage', 'w-[264px]'),
        },
        {
          id: 'sys-appimagectl',
          x: 696,
          y: 498,
          tilt: -0.8,
          draggable: true,
          zIndex: 4,
          content: renderSystemCard('appimagectl', 'w-[264px]'),
        },
        {
          id: 'sys-tread-quant',
          x: 1020,
          y: 78,
          tilt: 1,
          draggable: true,
          zIndex: 4,
          content: renderSystemCard('tread-quant'),
        },
        {
          id: 'sys-hermes-pmxt',
          x: 1020,
          y: 422,
          tilt: -1,
          draggable: true,
          zIndex: 4,
          content: renderSystemCard('hermes-pmxt'),
        },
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
        contentBounds: { x: 24, y: 20, width: 1300, height: 780 },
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
          x: 42,
          y: 44,
          zIndex: 3,
          content: (
            <section className="w-[412px] rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[9px] border border-[var(--hairline-strong)] bg-[var(--bg-recess)]">
                  <Image
                    src="/sprites/portrait-scholar.webp"
                    alt="Pixel portrait of Nguyen Thai Cong in scholar glasses"
                    width={64}
                    height={64}
                    unoptimized
                    className="pixelated h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10.5px] text-[var(--accent-cobalt)]">
                    Academic Path · Scholar&apos;s Study
                  </p>
                  <h1 className="mt-0.5 font-serif text-[1.5rem] font-medium leading-tight tracking-[-0.02em] text-[var(--ink-primary)]">
                    Nguyen Thai Cong
                  </h1>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                    0xharryriddle · Ho Chi Minh City
                  </p>
                </div>
              </div>
              <p className="mt-4 text-[0.9rem] leading-[1.68] text-[var(--ink-secondary)]">
                I am an{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">
                  independent researcher
                </strong>{' '}
                and systems builder studying how to keep AI agents and distributed protocols bound
                to replayable evidence — through executable post-training oracles, bias-checked
                quantitative evaluation, and certified consensus boundaries.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--hairline)] pt-3.5">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press-target inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-secondary)] hover:border-[var(--accent-cobalt)] hover:text-[var(--ink-primary)]"
                    >
                      <Icon className="h-3 w-3" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  )
                })}
                <Link
                  href="/experience"
                  className="editorial-link ml-auto self-center font-mono text-[11px] text-[var(--ink-muted)]"
                >
                  CV →
                </Link>
              </div>
            </section>
          ),
        },
        {
          id: 'ac-trajectory',
          x: 42,
          y: 416,
          draggable: true,
          zIndex: 3,
          content: (
            <section className="w-[412px] rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
              <h2 className="font-serif text-lg font-medium text-[var(--ink-primary)]">
                Research Trajectory
              </h2>
              <ol className="mt-3.5 space-y-3 border-l border-[var(--hairline-strong)] pl-4">
                {TRAJECTORY.map((era) => (
                  <li key={era.period} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-[var(--accent-cobalt)]"
                    />
                    <p className="font-mono text-[10.5px] tabular-nums text-[var(--accent-cobalt)]">
                      {era.period}
                    </p>
                    <h3 className="text-xs font-semibold text-[var(--ink-primary)]">{era.title}</h3>
                    <p className="mt-0.5 text-[11.5px] leading-[1.5] text-[var(--ink-secondary)]">
                      {era.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ),
        },
        ...papers.map((paper, idx) => ({
          id: `paper-${paper.id}`,
          x: 506,
          y: 44 + idx * 252,
          draggable: true,
          zIndex: 4,
          content: (
            <button
              type="button"
              onClick={() => openDetail(`paper-${paper.id}`)}
              className="press-target group flex w-[412px] flex-col overflow-hidden rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--accent-cobalt)]"
            >
              <div className="flex h-[112px] items-center justify-center border-b border-[var(--hairline)] bg-[#FCFBF8] p-3">
                <Image
                  src={paper.figure}
                  alt={`${paper.title} figure`}
                  width={340}
                  height={98}
                  unoptimized
                  className="h-full w-auto object-contain"
                />
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--ink-muted)]">
                  <span>{paper.venue.split('(')[0].trim()}</span>
                  <span className="text-[var(--accent-cobalt)]">Abstract · BibTeX →</span>
                </div>
                <h3 className="mt-1 line-clamp-3 font-serif text-[0.98rem] font-medium leading-[1.28] text-[var(--ink-primary)] group-hover:text-[var(--accent-cobalt)]">
                  {paper.title}
                </h3>
              </div>
            </button>
          ),
        })),
        {
          id: 'ac-honors',
          x: 968,
          y: 44,
          zIndex: 3,
          content: (
            <section className="w-[348px]">
              <h2 className="mb-3 font-serif text-lg font-medium text-[var(--ink-primary)]">
                Wall of Honors &amp; Degrees
              </h2>
              <div className="space-y-2.5">
                {honorItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openDetail(item.id)}
                      className="press-target flex w-full items-start gap-3 rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-3 text-left hover:border-[var(--accent-primary)]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[var(--hairline)] bg-[var(--bg-recess)] text-[var(--accent-primary-text)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-serif text-[0.95rem] font-medium leading-tight text-[var(--ink-primary)]">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-[var(--ink-secondary)]">
                          {item.sub}
                        </span>
                        <span className="mt-1 block font-mono text-[10.5px] font-medium tabular-nums text-[var(--accent-primary-text)]">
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
          y: 492,
          zIndex: 3,
          content: (
            <section className="w-[348px] rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-base font-medium text-[var(--ink-primary)]">
                  Research Log
                </h2>
                <Link
                  href="/garden"
                  className="font-mono text-[10.5px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  plant view →
                </Link>
              </div>
              <ul className="mt-2.5 divide-y divide-[var(--hairline)]">
                {researchLog.slice(0, 3).map((entry) => (
                  <li key={`${entry.date}-${entry.title}`} className="py-2">
                    <p className="font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                      {entry.date}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[var(--ink-primary)]">
                      {entry.title}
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

    // Story — horizontal chronicle (Maximize Human Potential × Industrial Revolution of AI)
    const storyNodes: PositionedNode[] = [
      {
        id: 'st-intro',
        x: 36,
        y: 158,
        zIndex: 3,
        content: (
          <section className="w-[348px]">
            <p className="font-mono text-[11px] text-[var(--accent-primary-text)]">
              Story · A short chronicle
            </p>
            <h1 className="mt-2 font-serif text-[2.45rem] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
              Mastering AI as a new industrial loom
            </h1>
            <p className="mt-3 text-sm leading-[1.68] text-[var(--ink-secondary)]">
              The steam engine did not replace human ambition; it multiplied what a single
              craftsperson could build. Scroll or drag horizontally to read the arc.
            </p>
          </section>
        ),
      },
      {
        id: 'st-act1',
        x: 448,
        y: 86,
        tilt: -1,
        draggable: true,
        zIndex: 3,
        content: (
          <article className="w-[320px] rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[10.5px] text-[var(--accent-cobalt)]">Act I · 2021–2024</p>
            <h2 className="mt-1 font-serif text-xl font-medium text-[var(--ink-primary)]">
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
            <p className="mt-3 text-xs leading-[1.65] text-[var(--ink-secondary)]">
              Studying software engineering at UIT (VNU-HCM) and building browser-embedded Substrate
              light clients taught a lasting rule: trust is weakest wherever verification stops.
            </p>
          </article>
        ),
      },
      {
        id: 'st-act2',
        x: 832,
        y: 162,
        tilt: 1,
        draggable: true,
        zIndex: 3,
        content: (
          <article className="w-[320px] rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[10.5px] text-[var(--accent-primary-text)]">
              Act II · 2025
            </p>
            <h2 className="mt-1 font-serif text-xl font-medium text-[var(--ink-primary)]">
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
            <p className="mt-3 text-xs leading-[1.65] text-[var(--ink-secondary)]">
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
        y: 78,
        tilt: -0.8,
        draggable: true,
        zIndex: 3,
        content: (
          <article className="w-[320px] rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[10.5px] text-[var(--signal-pass)]">Act III · 2026</p>
            <h2 className="mt-1 font-serif text-xl font-medium text-[var(--ink-primary)]">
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
            <p className="mt-3 text-xs leading-[1.65] text-[var(--ink-secondary)]">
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
        y: 186,
        zIndex: 3,
        content: (
          <div className="w-[244px] space-y-3">
            <Link
              href="/garden"
              className="press-target group block rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
            >
              <p className="font-mono text-[10.5px] text-[var(--signal-pass)]">Next room</p>
              <h2 className="mt-1 font-serif text-xl font-medium text-[var(--ink-primary)]">
                Explore /garden
              </h2>
              <p className="mt-1.5 text-xs leading-[1.55] text-[var(--ink-secondary)]">
                Watch every blog, system, and experiment bloom out of blank archival paper.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-primary-text)]">
                <span>Open garden</span>
                <ArrowRight className="folio-arrow h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
            <Link
              href="/blog"
              className="press-target flex items-center justify-between rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
            >
              <span>Read all {posts.length} blogs</span>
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
      contentBounds: { x: 16, y: 40, width: 1850, height: 560 },
    }
  }, [fedTokenIds, feedToken, hoveringDropZone, openDetail, posts.length, tab, theme])

  const activeDetail = drawerId ? (detailMap[drawerId] ?? null) : null

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Desktop: Infinite interactive spatial canvas */}
      <div className="hidden md:block">
        <InfiniteCanvas
          nodes={nodes}
          edges={edges}
          contentBounds={contentBounds}
          onCanvasDragState={handleCanvasDragState}
          onNodeDrop={handleNodeDrop}
        />
      </div>

      {/* Mobile: Calm vertical archival flow with 0 overflow */}
      <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-5 pb-28 pt-7 md:hidden">
        {tab === 'home' ? (
          <>
            <div className="flex items-center gap-3.5">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[9px] border border-[var(--hairline-strong)] bg-[var(--bg-recess)]">
                <Image
                  src="/sprites/portrait-builder.webp"
                  alt="Nguyen Thai Cong portrait"
                  width={56}
                  height={56}
                  unoptimized
                  className="pixelated h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-mono text-[10.5px] text-[var(--accent-primary-text)]">
                  0xharryriddle · HCMC
                </p>
                <p className="font-display text-sm font-medium text-[var(--ink-primary)]">
                  Nguyen Thai Cong
                </p>
              </div>
            </div>

            <section>
              <h1 className="font-serif text-[2.25rem] font-medium leading-[1.06] tracking-[-0.025em] text-[var(--ink-primary)]">
                Maximize human potential
              </h1>
              <p className="mt-3 text-[0.95rem] leading-[1.65] text-[var(--ink-secondary)]">
                Mastering and befriending AI like an industrial revolution — building quantitative
                trading engines, post-trained coding agents, and formally bounded protocols anchored
                to replayable evidence.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press-target inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--ink-secondary)]"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  )
                })}
                <Link
                  href="/experience"
                  className="editorial-link ml-1 font-mono text-[11px] text-[var(--ink-muted)]"
                >
                  CV →
                </Link>
                <Link
                  href="/knowledge"
                  className="editorial-link ml-1 font-mono text-[11px] text-[var(--ink-muted)]"
                >
                  Knowledge vault →
                </Link>
              </div>
            </section>

            <section className="space-y-3">
              <HumanAILoomCard
                fedIds={fedTokenIds}
                hoverActive={false}
                onInspectDetail={openDetail}
                onReset={() => setFedTokenIds([])}
              />
              <div className="flex flex-wrap gap-2">
                {LOOM_TOKENS.map((tok) => (
                  <LoomTokenChip
                    key={tok.id}
                    token={tok}
                    fed={fedTokenIds.includes(tok.id)}
                    onActivate={feedToken}
                  />
                ))}
              </div>
            </section>

            <div className="grid gap-3">
              <Link
                href="/systems"
                className="press-target rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4"
              >
                <p className="font-mono text-[10.5px] text-[var(--accent-primary-text)]">
                  01 · Industrial Builder
                </p>
                <p className="mt-1 font-display text-sm font-medium text-[var(--ink-primary)]">
                  Constellation of 6 systems →
                </p>
              </Link>
              <Link
                href="/academic"
                className="press-target rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4"
              >
                <p className="font-mono text-[10.5px] text-[var(--accent-cobalt)]">
                  02 · Scholar&apos;s Study
                </p>
                <p className="mt-1 font-display text-sm font-medium text-[var(--ink-primary)]">
                  Papers, Wall of Honors &amp; BibTeX →
                </p>
              </Link>
              <Link
                href="/garden"
                className="press-target rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4"
              >
                <p className="font-mono text-[10.5px] text-[var(--signal-pass)]">
                  03 · Dedicated Garden
                </p>
                <p className="mt-1 font-display text-sm font-medium text-[var(--ink-primary)]">
                  Solarpunk pixel garden →
                </p>
              </Link>
            </div>
          </>
        ) : tab === 'builder' ? (
          <>
            <header>
              <p className="font-mono text-[10.5px] text-[var(--accent-primary-text)]">
                Industrial Builder
              </p>
              <h1 className="mt-1 font-serif text-[1.95rem] font-medium leading-[1.12] tracking-[-0.02em]">
                Constellation of shipped tools
              </h1>
            </header>
            <div className="space-y-3">
              {products.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => openDetail(`sys-${p.slug}`)}
                  className="press-target block w-full overflow-hidden rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] text-left"
                >
                  {p.screenshot ? (
                    <div className="aspect-[16/9] w-full overflow-hidden border-b border-[var(--hairline)] bg-[var(--code-bg)]">
                      <Image
                        src={p.screenshot}
                        alt={`${p.name} screenshot`}
                        width={560}
                        height={315}
                        unoptimized
                        className="h-full w-full object-cover object-left-top"
                      />
                    </div>
                  ) : p.artwork ? (
                    <div className="aspect-[16/9] w-full overflow-hidden border-b border-[var(--hairline)] bg-[var(--bg-recess)]">
                      <Image
                        src={p.artwork}
                        alt={`${p.name} illustration plate`}
                        width={560}
                        height={315}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="p-4">
                    <div className="flex items-center justify-between font-mono text-[10.5px] tabular-nums text-[var(--ink-muted)]">
                      <span>{p.code}</span>
                      <span>{p.metrics[0]?.value}</span>
                    </div>
                    <h2 className="mt-1 font-display text-base font-medium text-[var(--ink-primary)]">
                      {p.name}
                    </h2>
                    <p className="mt-1 text-xs leading-[1.55] text-[var(--ink-secondary)]">
                      {p.tagline}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : tab === 'academic' ? (
          <>
            <header>
              <div className="flex items-center gap-3.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[9px] border border-[var(--hairline-strong)] bg-[var(--bg-recess)]">
                  <Image
                    src="/sprites/portrait-scholar.webp"
                    alt="Pixel portrait of Nguyen Thai Cong in scholar glasses"
                    width={56}
                    height={56}
                    unoptimized
                    className="pixelated h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10.5px] text-[var(--accent-cobalt)]">
                    Academic Path
                  </p>
                  <h1 className="mt-0.5 font-serif text-[1.75rem] font-medium leading-[1.12] tracking-[-0.02em]">
                    Nguyen Thai Cong
                  </h1>
                </div>
              </div>
              <p className="mt-3 text-sm leading-[1.65] text-[var(--ink-secondary)]">
                Independent researcher building verifiable quantitative engines, executable
                post-training oracles, and certified consensus boundaries.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press-target inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-secondary)]"
                    >
                      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  )
                })}
              </div>
            </header>
            <section className="space-y-2.5">
              <h2 className="font-serif text-lg font-medium">Manuscripts</h2>
              {papers.map((paper) => (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => openDetail(`paper-${paper.id}`)}
                  className="press-target block w-full rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 text-left"
                >
                  <p className="font-mono text-[10px] tabular-nums text-[var(--accent-cobalt)]">
                    {paper.year} · {paper.venue.split('(')[0].trim()}
                  </p>
                  <h3 className="mt-1 font-serif text-base font-medium leading-snug text-[var(--ink-primary)]">
                    {paper.title}
                  </h3>
                </button>
              ))}
            </section>
            <section className="space-y-2.5">
              <h2 className="font-serif text-lg font-medium">Wall of Honors</h2>
              {competitiveWork.map((item, idx) => {
                const id = idx === 0 ? 'honor-santa' : idx === 1 ? 'honor-halo' : 'honor-viettel'
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => openDetail(id)}
                    className="press-target block w-full rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-3.5 text-left"
                  >
                    <p className="font-serif text-sm font-medium text-[var(--ink-primary)]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] tabular-nums text-[var(--accent-primary-text)]">
                      {item.metric}
                    </p>
                  </button>
                )
              })}
            </section>
          </>
        ) : (
          <>
            <header>
              <p className="font-mono text-[10.5px] text-[var(--accent-primary-text)]">Story</p>
              <h1 className="mt-1 font-serif text-[2rem] font-medium leading-[1.1]">
                Mastering AI as a new industrial loom
              </h1>
            </header>
            <div className="space-y-4">
              {TRAJECTORY.map((era) => (
                <article
                  key={era.period}
                  className="rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4"
                >
                  <p className="font-mono text-[10.5px] text-[var(--accent-cobalt)]">
                    {era.period}
                  </p>
                  <h2 className="mt-1 font-serif text-lg font-medium text-[var(--ink-primary)]">
                    {era.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-[1.6] text-[var(--ink-secondary)]">
                    {era.detail}
                  </p>
                </article>
              ))}
              <Link
                href="/garden"
                className="flex items-center justify-between rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 font-display text-sm font-medium text-[var(--ink-primary)]"
              >
                <span>Enter the living garden</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </main>

      <InDepthDrawer detail={activeDetail} onClose={() => setDrawerId(null)} />
      <StudioDock activeTab={tab} />
    </div>
  )
}
