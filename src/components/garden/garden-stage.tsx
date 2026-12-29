'use client'

import { Moon, RefreshCw, Search, Sun, Sunset } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { buildDetailMap, resolveDetailAlias } from '@/components/atelier/catalog'
import { InDepthDrawer } from '@/components/atelier/indepth-drawer'
import { StudioDock } from '@/components/atelier/studio-dock'
import type { AtelierPostItem } from '@/components/atelier/types'
import { useTheme } from '@/components/theme-provider'
import { competitiveWork } from '@/data/competitiveWork'
import { education } from '@/data/education'
import { papers } from '@/data/papers'
import { products } from '@/data/products'
import { researchLog } from '@/data/researchLog'
import type { GardenCategory, GardenItem, SpecimenSpecies } from '@/garden'
import { formatDate } from '@/lib/utils'
import { GardenField } from './garden-field'
import { GardenBrandMark, SpecimenIcon } from './specimen-icons'

const PRODUCT_META: Record<
  string,
  { species: SpecimenSpecies; category: Exclude<GardenCategory, 'all'> }
> = {
  vietquant: { species: 'quant-bloom', category: 'quant' },
  'lattice-bridge': { species: 'coin-lotus', category: 'chain' },
  sage: { species: 'coin-lotus', category: 'chain' },
  'tread-quant': { species: 'tread-bot', category: 'ai-bots' },
  'hermes-pmxt': { species: 'bot-sprout', category: 'ai-bots' },
  appimagectl: { species: 'bot-sprout', category: 'ai-bots' },
}

const FILTER_OPTIONS: Array<{ id: GardenCategory; label: string }> = [
  { id: 'all', label: 'all' },
  { id: 'quant', label: 'quant & bills' },
  { id: 'ai-bots', label: 'ai & bots' },
  { id: 'chain', label: 'chain & proofs' },
  { id: 'writing', label: 'notes' },
]

export function GardenStage({ posts }: { posts: AtelierPostItem[] }) {
  const router = useRouter()
  const { lighting, cycleLighting, setPaletteOpen } = useTheme()

  const [category, setCategory] = useState<GardenCategory>('all')
  const [seed, setSeed] = useState(202612)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [isPickingFromCanvas, setIsPickingFromCanvas] = useState(false)
  const isPickingFromCanvasRef = useRef(false)
  isPickingFromCanvasRef.current = isPickingFromCanvas
  const [drawerId, setDrawerId] = useState<string | null>(null)
  const [activityText, setActivityText] = useState(
    'cong watering sprouts · click bots or blank paper',
  )

  const itemRefs = useRef<Record<string, HTMLElement | null>>({})
  const scrollTimerRef = useRef<number | null>(null)

  const detailMap = useMemo(() => buildDetailMap(), [])

  const allItems = useMemo<GardenItem[]>(() => {
    const systemItems: GardenItem[] = products.map((product) => {
      const mapping = PRODUCT_META[product.slug] ?? { species: 'quant-bloom', category: 'quant' }
      return {
        id: `sys-${product.slug}`,
        title: product.name,
        meta: `${product.code} · ${product.metrics[0]?.value ?? product.year}`,
        category: mapping.category,
        species: mapping.species,
        date: product.year,
        metric: product.metrics[0]?.value,
        featured: product.slug === 'vietquant' || product.slug === 'tread-quant',
        href: `/projects/${product.slug}`,
        drawerId: `sys-${product.slug}`,
      }
    })

    const paperItems: GardenItem[] = papers.map((paper) => ({
      id: `paper-${paper.id}`,
      title: `${paper.title.split(':')[0] ?? paper.title} (paper)`,
      meta: `${paper.year} · ${paper.firstAuthor ? 'First author' : 'Co-author'}`,
      category: paper.category === 'ai-quant' ? 'ai-bots' : 'chain',
      species: 'folio-bloom',
      date: String(paper.year),
      metric: paper.venue.split('(')[0].trim().slice(0, 20),
      featured: paper.id === 'sage-2026',
      drawerId: `paper-${paper.id}`,
    }))

    const honorItems: GardenItem[] = competitiveWork.map((item, idx) => {
      const id = idx === 0 ? 'honor-santa' : idx === 1 ? 'honor-halo' : 'honor-viettel'
      return {
        id,
        title: item.name.split('—')[0].trim(),
        meta: `${item.year} · ${item.metric ?? item.role}`,
        category: idx === 0 ? 'quant' : 'ai-bots',
        species: idx === 2 ? 'bot-sprout' : 'laurel-crown',
        date: String(item.year),
        metric: item.metric,
        featured: idx === 0,
        drawerId: id,
      }
    })

    const uit = education[0]
    if (uit) {
      honorItems.push({
        id: 'honor-uit',
        title: uit.degree,
        meta: `${uit.startDate.slice(0, 4)}–${uit.endDate ? uit.endDate.slice(0, 4) : 'Now'} · UIT`,
        category: 'chain',
        species: 'laurel-crown',
        date: '2025',
        metric: 'Thesis',
        drawerId: 'honor-uit',
      })
    }

    const blogItems: GardenItem[] = posts.map((post) => ({
      id: `post-${post.slug}`,
      title: post.title,
      meta: formatDate(post.publishedAt),
      category: 'writing',
      species: 'folio-bloom',
      date: post.publishedAt,
      metric: `${post.readingTime} min`,
      href: `/blog/${post.slug}`,
    }))

    const logItems: GardenItem[] = researchLog.slice(0, 3).map((entry, idx) => ({
      id: `log-${idx}`,
      title: entry.title,
      meta: entry.date,
      category: 'writing',
      species: idx === 0 ? 'coin-lotus' : idx === 1 ? 'quant-bloom' : 'folio-bloom',
      date: entry.date,
      href: entry.href,
      external: Boolean(entry.href?.startsWith('http')),
    }))

    return [...systemItems, ...paperItems, ...honorItems, ...blogItems, ...logItems]
  }, [posts])

  const visibleItems = useMemo(
    () => (category === 'all' ? allItems : allItems.filter((item) => item.category === category)),
    [allItems, category],
  )

  const activeIndex = useMemo(
    () => (activeId ? visibleItems.findIndex((item) => item.id === activeId) : -1),
    [activeId, visibleItems],
  )

  useEffect(() => {
    const applyFocus = (raw: string) => {
      const resolved = resolveDetailAlias(raw, detailMap)
      if (resolved) {
        setDrawerId(resolved)
        setActiveId(resolved)
      }
    }
    const params = new URLSearchParams(window.location.search)
    const focusParam = params.get('focus')
    if (focusParam) applyFocus(focusParam)

    const onWorldJump = (event: Event) => {
      const custom = event as CustomEvent<{ entityId?: string }>
      if (custom.detail?.entityId) {
        applyFocus(custom.detail.entityId)
      }
    }
    window.addEventListener('ntc-world-jump', onWorldJump)
    return () => window.removeEventListener('ntc-world-jump', onWorldJump)
  }, [detailMap])

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current)
    }
  }, [])

  const handleCanvasHover = useCallback(
    (index: number) => {
      const item = index >= 0 ? visibleItems[index] : null
      if (!item) {
        if (isPickingFromCanvasRef.current) {
          setActiveId(null)
          isPickingFromCanvasRef.current = false
          setIsPickingFromCanvas(false)
        }
        return
      }
      setActiveId(item.id)
      isPickingFromCanvasRef.current = true
      setIsPickingFromCanvas(true)

      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current)
        scrollTimerRef.current = null
      }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      scrollTimerRef.current = window.setTimeout(() => {
        itemRefs.current[item.id]?.scrollIntoView({
          block: 'nearest',
          behavior: reduced ? 'auto' : 'smooth',
        })
      }, 120)
    },
    [visibleItems],
  )

  const handleOpenItem = useCallback(
    (item: GardenItem) => {
      if (item.drawerId && detailMap[item.drawerId] && !item.href) {
        setDrawerId(item.drawerId)
        return
      }
      if (item.href) {
        if (item.external) {
          window.open(item.href, '_blank', 'noopener,noreferrer')
        } else {
          router.push(item.href)
        }
        return
      }
      if (item.drawerId && detailMap[item.drawerId]) {
        setDrawerId(item.drawerId)
      }
    },
    [detailMap, router],
  )

  const handleCanvasSelect = useCallback(
    (index: number) => {
      const item = visibleItems[index]
      if (item) handleOpenItem(item)
    },
    [handleOpenItem, visibleItems],
  )

  const activeDetail = drawerId ? (detailMap[drawerId] ?? null) : null

  return (
    <div className="flex min-h-[100dvh] flex-col-reverse bg-[var(--bg-canvas)] text-[var(--ink-primary)] md:h-[100dvh] md:flex-row md:overflow-hidden">
      {/* Left borderless archival index (inspired by garden.binhph.am) */}
      <aside
        aria-label="Garden index"
        className="flex w-full flex-col px-6 pb-24 pt-6 md:h-full md:w-[44%] md:shrink-0 md:px-12 md:pb-8 md:pt-11 lg:w-[36%]"
      >
        <header className="mb-6 shrink-0 md:mb-8">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="garden-reveal inline-flex items-center gap-2.5 text-[var(--ink-primary)] hover:opacity-80"
              style={{ '--reveal-i': 0 } as React.CSSProperties}
            >
              <GardenBrandMark height={18} />
              <h1 className="font-display text-[1.0625rem] font-medium lowercase tracking-[-0.02em]">
                cong&apos;s garden
              </h1>
            </Link>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setSeed((prev) => prev + 17)}
                aria-label="Replant garden arrangement"
                title="Replant garden"
                className="press-target flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={cycleLighting}
                aria-label="Cycle paper lighting"
                title={`Lighting: ${lighting}`}
                className="press-target flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
              >
                {lighting === 'morning' ? (
                  <Sun className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                ) : lighting === 'golden' ? (
                  <Sunset className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Open search palette"
                title="Search (/)"
                className="press-target flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] hover:text-[var(--ink-primary)]"
              >
                <Search className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </div>

          <p
            className="garden-reveal mt-1.5 max-w-[36ch] text-[0.92rem] font-normal lowercase leading-[1.55] tracking-[-0.01em] text-[var(--ink-muted)]"
            style={{ '--reveal-i': 1 } as React.CSSProperties}
          >
            moss-grown bots, quant bills, btc/eth/sol coins &amp; notes blooming on blank paper
          </p>

          <p
            aria-live="polite"
            className="garden-reveal mt-2 inline-flex items-center gap-1.5 font-mono text-[10.5px] lowercase text-[var(--accent-primary-text)]"
            style={{ '--reveal-i': 2 } as React.CSSProperties}
          >
            <span
              aria-hidden="true"
              className="h-1 w-1 shrink-0 rounded-[1px] bg-[var(--accent-primary)]"
            />
            <span>{activityText}</span>
          </p>

          <nav
            aria-label="Garden domains"
            className="garden-reveal mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[0.84rem] lowercase"
            style={{ '--reveal-i': 2 } as React.CSSProperties}
          >
            {FILTER_OPTIONS.map((option) => {
              const active = category === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(option.id)
                    setActiveId(null)
                    setIsPickingFromCanvas(false)
                  }}
                  className={`press-target py-1 transition-colors duration-150 ${
                    active
                      ? 'font-medium text-[var(--ink-primary)] underline decoration-[var(--accent-primary)] decoration-[1.5px] underline-offset-[5px]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
            <span className="inline-flex items-center gap-3.5 whitespace-nowrap">
              <span aria-hidden="true" className="hidden text-[var(--hairline-strong)] sm:inline">
                ·
              </span>
              <Link href="/" className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]">
                ← studio
              </Link>
            </span>
          </nav>
        </header>

        <section aria-label="Planted artifacts" className="relative min-h-0 flex-1">
          <div
            data-picking={isPickingFromCanvas ? '' : undefined}
            onPointerLeave={() => {
              if (!isPickingFromCanvas) setActiveId(null)
            }}
            className="garden-list garden-no-scrollbar -mx-2 h-full px-2 pb-16 md:overflow-y-auto"
          >
            {visibleItems.map((item, idx) => {
              const isPicked = activeId === item.id
              const isDimmed = Boolean(activeId && !isPicked)
              const rowClass = 'garden-item'
              const dimStyle: React.CSSProperties = {
                opacity: isDimmed ? 0.3 : 1,
              }
              const inner = (
                <>
                  <div className="flex items-center gap-2">
                    <span className="garden-item-icon shrink-0">
                      <SpecimenIcon species={item.species} size={15} />
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                      {item.meta}
                    </span>
                  </div>
                  <h2 className="mt-0.5 text-[1.02rem] font-normal leading-[1.35] tracking-[-0.015em] text-[var(--ink-primary)]">
                    {item.title}
                  </h2>
                </>
              )

              if (item.drawerId && !item.href) {
                return (
                  <div
                    key={item.id}
                    className="garden-reveal"
                    style={{ '--reveal-i': Math.min(idx + 3, 14) } as React.CSSProperties}
                  >
                    <button
                      ref={(el) => {
                        itemRefs.current[item.id] = el
                      }}
                      type="button"
                      data-picked={isPicked ? '' : undefined}
                      style={dimStyle}
                      onPointerEnter={() => {
                        setIsPickingFromCanvas(false)
                        setActiveId(item.id)
                      }}
                      onFocus={() => setActiveId(item.id)}
                      onClick={() => handleOpenItem(item)}
                      className={`${rowClass} w-full text-left`}
                    >
                      {inner}
                    </button>
                  </div>
                )
              }

              if (item.external && item.href) {
                return (
                  <div
                    key={item.id}
                    className="garden-reveal"
                    style={{ '--reveal-i': Math.min(idx + 3, 14) } as React.CSSProperties}
                  >
                    <a
                      ref={(el) => {
                        itemRefs.current[item.id] = el
                      }}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-picked={isPicked ? '' : undefined}
                      style={dimStyle}
                      onPointerEnter={() => {
                        setIsPickingFromCanvas(false)
                        setActiveId(item.id)
                      }}
                      onFocus={() => setActiveId(item.id)}
                      className={rowClass}
                    >
                      {inner}
                    </a>
                  </div>
                )
              }

              return (
                <div
                  key={item.id}
                  className="garden-reveal"
                  style={{ '--reveal-i': Math.min(idx + 3, 14) } as React.CSSProperties}
                >
                  <Link
                    ref={(el) => {
                      itemRefs.current[item.id] = el
                    }}
                    href={item.href ?? '/'}
                    data-picked={isPicked ? '' : undefined}
                    style={dimStyle}
                    onPointerEnter={() => {
                      setIsPickingFromCanvas(false)
                      setActiveId(item.id)
                    }}
                    onFocus={() => setActiveId(item.id)}
                    className={rowClass}
                  >
                    {inner}
                  </Link>
                </div>
              )
            })}
          </div>
          <div aria-hidden="true" className="garden-scroll-fade-bottom hidden md:block" />
        </section>
      </aside>

      {/* Right seamless blank-paper Solarpunk pixel garden */}
      <main className="h-[40svh] min-h-[280px] w-full shrink-0 md:h-full md:min-h-0 md:flex-1">
        <GardenField
          items={visibleItems}
          lighting={lighting}
          seed={seed}
          activeIndex={activeIndex}
          onHoverChange={handleCanvasHover}
          onSelectIndex={handleCanvasSelect}
          onActivityChange={setActivityText}
        />
      </main>

      <InDepthDrawer detail={activeDetail} onClose={() => setDrawerId(null)} />
      <StudioDock activeTab="garden" />
    </div>
  )
}
