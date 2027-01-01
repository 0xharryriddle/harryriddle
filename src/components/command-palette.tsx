'use client'

import {
  ArrowRight,
  BookOpen,
  Compass,
  Cpu,
  FileText,
  Library,
  Search,
  Trophy,
  X,
} from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NativeDialog } from '@/components/native-dialog'
import { useTheme } from '@/components/theme-provider'
import { competitiveWork } from '@/data/competitiveWork'
import { education } from '@/data/education'
import knowledgeIndexData from '@/data/knowledge-index.json'
import { papers } from '@/data/papers'
import { products } from '@/data/products'
import type { KnowledgeIndexData } from '@/lib/knowledge-types'

const knowledgeIndex = knowledgeIndexData as KnowledgeIndexData

const DEFAULT_KNOWLEDGE_HUB_CODES = [
  '00',
  '200',
  '201',
  '210',
  '270',
  '220',
  '230',
  '260',
  '240',
  '130',
  '149',
  '110',
  '60',
  '140',
] as const

const MAX_KNOWLEDGE_SEARCH_HITS = 40

export interface PalettePostItem {
  slug: string
  title: string
  publishedAt: string
}

interface WorldTarget {
  entityId: string
  zone: 'builder' | 'academic'
}

interface PaletteEntry {
  id: string
  group: 'Pages' | 'Systems' | 'Papers' | 'Honors' | 'Blogs' | 'Knowledge'
  title: string
  subtitle: string
  meta?: string
  keywords?: string
  href: string
  external?: boolean
  worldEntityId?: string
  worldZone?: 'builder' | 'academic'
}

const PRODUCT_WORLD_TARGETS: Record<string, WorldTarget> = {
  vietquant: { entityId: 'sys-vietquant', zone: 'builder' },
  'tread-quant': { entityId: 'sys-tread-quant', zone: 'builder' },
  'lattice-bridge': { entityId: 'sys-lattice-bridge', zone: 'builder' },
  'hermes-pmxt': { entityId: 'sys-hermes-pmxt', zone: 'builder' },
  appimagectl: { entityId: 'sys-appimagectl', zone: 'builder' },
  sage: { entityId: 'sys-sage', zone: 'builder' },
}

const TROPHY_ENTITY_IDS = ['honor-santa', 'honor-halo', 'honor-viettel'] as const

const STATIC_PAGES: PaletteEntry[] = [
  {
    id: 'page-home',
    group: 'Pages',
    title: 'Home — Studio Canvas (/)',
    subtitle: 'Maximize human potential · interactive Human × AI Companion',
    meta: 'home',
    href: '/',
  },
  {
    id: 'switch-builder',
    group: 'Pages',
    title: 'Builder Constellation (/systems)',
    subtitle: 'Interactive spatial map of 6 shipped systems and roots',
    meta: 'builder',
    href: '/systems',
  },
  {
    id: 'switch-academic',
    group: 'Pages',
    title: "Scholar's Study (/academic)",
    subtitle: 'Manuscripts, SVG diagrams, Wall of Honors, and BibTeX',
    meta: 'academic',
    href: '/academic',
  },
  {
    id: 'page-knowledge',
    group: 'Pages',
    title: 'Knowledge Vault (/knowledge)',
    subtitle: 'Interactive monographs across math, quant, HFT, systems, AI, and fintech',
    meta: 'knowledge',
    href: '/knowledge',
  },
  {
    id: 'page-knowledge-graph',
    group: 'Pages',
    title: 'Knowledge Graph (/knowledge/graph)',
    subtitle: 'Obsidian-style force-directed map of all notes, backlinks, tags, systems, and essays',
    meta: 'graph',
    href: '/knowledge/graph',
  },
  {
    id: 'page-knowledge-lab',
    group: 'Pages',
    title: 'Interactive Visual Lab (/knowledge/lab)',
    subtitle: `${knowledgeIndex.totalSimulations} offline interactive simulations across finance, kernels, and RL`,
    meta: 'lab',
    href: '/knowledge/lab',
  },
  {
    id: 'page-knowledge-figures',
    group: 'Pages',
    title: 'Vector Schematic Gallery (/knowledge/figures)',
    subtitle: `${knowledgeIndex.totalFigures} deterministic SVG architecture and math diagrams`,
    meta: 'figures',
    href: '/knowledge/figures',
  },
  {
    id: 'page-garden',
    group: 'Pages',
    title: 'Solarpunk Garden (/garden)',
    subtitle: 'Moss-grown bots, quant bills, coins & notes',
    meta: 'garden',
    href: '/garden',
  },
  {
    id: 'page-story',
    group: 'Pages',
    title: 'Story Chronicle (/story)',
    subtitle: 'Mastering and befriending AI like a new industrial revolution',
    meta: 'story',
    href: '/story',
  },
  {
    id: 'page-projects',
    group: 'Pages',
    title: 'Systems (/projects)',
    subtitle: 'Six public builds across quant, AI, and verification',
    href: '/projects',
  },
  {
    id: 'page-blog',
    group: 'Pages',
    title: 'Blogs (/blog)',
    subtitle: 'Technical blog posts and implementation deep-dives',
    href: '/blog',
  },
  {
    id: 'page-experience',
    group: 'Pages',
    title: 'Experience (/experience)',
    subtitle: 'Sense ERP, LearnWeb3, UIT education, and working set',
    href: '/experience',
  },
  {
    id: 'page-about',
    group: 'Pages',
    title: 'About (/about)',
    subtitle: 'Background, tool stack, and external profiles',
    href: '/about',
  },
  {
    id: 'page-community',
    group: 'Pages',
    title: 'Community (/community)',
    subtitle: 'Substrate and Polkadot walkthrough tutorials',
    href: '/community',
  },
  {
    id: 'page-resume',
    group: 'Pages',
    title: 'Resume and CV (/resume)',
    subtitle: 'Summary status and links to current work',
    href: '/resume',
  },
]

function GroupIcon({ group }: { group: PaletteEntry['group'] }) {
  switch (group) {
    case 'Pages':
      return (
        <Compass className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
      )
    case 'Systems':
      return (
        <Cpu className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
      )
    case 'Papers':
      return (
        <BookOpen
          className="h-4 w-4 text-[var(--ink-muted)]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      )
    case 'Honors':
      return (
        <Trophy className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
      )
    case 'Blogs':
      return (
        <FileText
          className="h-4 w-4 text-[var(--ink-muted)]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      )
    case 'Knowledge':
      return (
        <Library className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
      )
  }
}

export function CommandPalette({ posts }: { posts: PalettePostItem[] }) {
  const { paletteOpen, setPaletteOpen } = useTheme()
  const pathname = usePathname()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const allEntries = useMemo<PaletteEntry[]>(() => {
    const productEntries: PaletteEntry[] = products.map((product) => {
      const target = PRODUCT_WORLD_TARGETS[product.slug]
      return {
        id: `sys-${product.slug}`,
        group: 'Systems',
        title: product.name,
        subtitle: product.tagline,
        meta: `${product.code} · ${product.year}`,
        href: target
          ? `${target.zone === 'academic' ? '/academic' : '/systems'}?focus=${target.entityId}`
          : `/projects/${product.slug}`,
        worldEntityId: target?.entityId,
        worldZone: target?.zone,
      }
    })

    const paperEntries: PaletteEntry[] = papers.map((paper) => ({
      id: `paper-${paper.id}`,
      group: 'Papers',
      title: paper.title,
      subtitle: `${paper.venue} · ${paper.status}`,
      meta: String(paper.year),
      href: `/academic?focus=paper-${paper.id}`,
      worldEntityId: `paper-${paper.id}`,
      worldZone: 'academic',
    }))

    const honorEntries: PaletteEntry[] = [
      ...competitiveWork.map((item, idx) => {
        const entityId = TROPHY_ENTITY_IDS[idx] ?? 'honor-santa'
        return {
          id: `honor-${entityId}`,
          group: 'Honors' as const,
          title: item.name,
          subtitle: item.result ?? item.role,
          meta: item.metric ?? String(item.year),
          href: `/academic?focus=${entityId}`,
          worldEntityId: entityId,
          worldZone: 'academic' as const,
        }
      }),
      ...education.map((edu) => ({
        id: `honor-uit-${edu.id}`,
        group: 'Honors' as const,
        title: `${edu.degree} — UIT`,
        subtitle: edu.institution,
        meta: 'Diploma',
        href: '/academic?focus=honor-uit',
        worldEntityId: 'honor-uit',
        worldZone: 'academic' as const,
      })),
    ]

    const postEntries: PaletteEntry[] = posts.map((post) => ({
      id: `post-${post.slug}`,
      group: 'Blogs',
      title: post.title,
      subtitle: 'Blog post',
      meta: post.publishedAt,
      href: `/blog/${post.slug}`,
    }))

    return [...STATIC_PAGES, ...productEntries, ...paperEntries, ...honorEntries, ...postEntries]
  }, [posts])

  const knowledgeEntries = useMemo<PaletteEntry[]>(
    () =>
      knowledgeIndex.notes.map((note) => ({
        id: `know-${note.slug}`,
        group: 'Knowledge',
        title: note.title,
        subtitle: note.summary ? `${note.chapterTitle} — ${note.summary}` : note.chapterTitle,
        meta: note.code ? note.code : note.chapterNumber,
        keywords: [note.code, note.chapterTitle, note.summary, ...note.tags]
          .join(' ')
          .toLowerCase(),
        href: `/knowledge/${note.slug}`,
      })),
    [],
  )

  const defaultKnowledgeEntries = useMemo<PaletteEntry[]>(() => {
    const picked: PaletteEntry[] = []
    const seen = new Set<string>()
    for (const code of DEFAULT_KNOWLEDGE_HUB_CODES) {
      const idx = knowledgeIndex.notes.findIndex(
        (note) => note.code === code && !seen.has(note.slug),
      )
      if (idx !== -1) {
        seen.add(knowledgeIndex.notes[idx].slug)
        picked.push(knowledgeEntries[idx])
      }
    }
    return picked.length > 0 ? picked : knowledgeEntries.slice(0, 12)
  }, [knowledgeEntries])

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return [...allEntries, ...defaultKnowledgeEntries]
    const coreMatches = allEntries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.group.toLowerCase().includes(q) ||
        (entry.meta?.toLowerCase().includes(q) ?? false),
    )
    const knowledgeMatches = knowledgeEntries
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(q) ||
          entry.group.toLowerCase().includes(q) ||
          (entry.meta?.toLowerCase().includes(q) ?? false) ||
          (entry.keywords?.includes(q) ?? false),
      )
      .slice(0, MAX_KNOWLEDGE_SEARCH_HITS)
    return [...coreMatches, ...knowledgeMatches]
  }, [allEntries, defaultKnowledgeEntries, knowledgeEntries, query])

  const closePalette = useCallback(() => {
    setPaletteOpen(false)
    setQuery('')
    setActiveIndex(0)
  }, [setPaletteOpen])

  const selectEntry = useCallback(
    (entry: PaletteEntry) => {
      closePalette()
      const isStudioRoute =
        pathname === '/' ||
        pathname === '/systems' ||
        pathname === '/academic' ||
        pathname === '/garden' ||
        pathname === '/story' ||
        pathname === '/research'
      if (entry.worldEntityId && isStudioRoute) {
        window.dispatchEvent(
          new CustomEvent('ntc-world-jump', {
            detail: { entityId: entry.worldEntityId },
          }),
        )
      } else if (entry.external) {
        window.open(entry.href, '_blank', 'noopener,noreferrer')
      } else {
        router.push(entry.href)
      }
    },
    [pathname, router, closePalette],
  )

  const openPalette = useCallback(() => {
    setQuery('')
    setActiveIndex(0)
    setPaletteOpen(true)
  }, [setPaletteOpen])

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat) return
      const target = event.target as HTMLElement | null
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
      const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey
      if (shortcut) {
        event.preventDefault()
        if (paletteOpen) closePalette()
        else openPalette()
      } else if (slash && !isEditable && !paletteOpen) {
        event.preventDefault()
        openPalette()
      }
    }

    window.addEventListener('keydown', onGlobalKeyDown)
    return () => window.removeEventListener('keydown', onGlobalKeyDown)
  }, [paletteOpen, closePalette, openPalette])

  if (!paletteOpen) return null

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || filteredEntries.length === 0) return

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const count = filteredEntries.length
      const next = (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + count) % count
      setActiveIndex(next)
      optionRefs.current[next]?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const target = filteredEntries[activeIndex]
      if (target) selectEntry(target)
    }
  }

  return (
    <NativeDialog
      onClose={closePalette}
      initialFocusRef={inputRef}
      aria-label="Command search"
      onKeyDown={(event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault()
          if (!event.repeat) closePalette()
        }
      }}
      className="items-start justify-center"
    >
      <div className="relative z-10 mt-3 flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-xl flex-col overflow-hidden rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-2xl sm:mt-[10dvh] sm:max-h-[80dvh]">
        <div className="flex shrink-0 items-center gap-2 border-b border-[var(--hairline)] py-1.5 pl-3 pr-1.5 sm:gap-3 sm:pl-5 sm:pr-3">
          <Search
            className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-controls="command-results"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-activedescendant={
              filteredEntries[activeIndex] ? `command-option-${activeIndex}` : undefined
            }
            autoComplete="off"
            enterKeyHint="go"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
              optionRefs.current[0]?.scrollIntoView({ block: 'nearest' })
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search the studio"
            aria-label="Search systems, papers, honors, knowledge, and notes"
            className="min-h-11 min-w-0 flex-1 rounded bg-transparent px-1 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close command search"
            className="press-target grid size-11 shrink-0 place-items-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div
          className="world-panel-scroll min-h-0 max-h-[60dvh] overflow-y-auto overscroll-contain p-1.5 sm:p-2"
          tabIndex={-1}
        >
          <p
            role="status"
            className={
              filteredEntries.length ? 'sr-only' : 'py-8 text-center text-[var(--ink-secondary)]'
            }
          >
            {filteredEntries.length
              ? `${filteredEntries.length} results shown`
              : 'No matching entries'}
          </p>
          <div
            id="command-results"
            role="listbox"
            aria-label="Search results"
            className="space-y-0.5"
          >
            {filteredEntries.map((entry, idx) => {
              const isSelected = idx === activeIndex
              return (
                <button
                  key={entry.id}
                  ref={(el) => {
                    optionRefs.current[idx] = el
                  }}
                  type="button"
                  id={`command-option-${idx}`}
                  role="option"
                  tabIndex={-1}
                  aria-selected={isSelected}
                  onPointerMove={(event) => {
                    if (event.pointerType === 'mouse' && !isSelected) setActiveIndex(idx)
                  }}
                  onClick={() => selectEntry(entry)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border-l-2 px-2 py-2.5 text-left sm:gap-3 sm:px-3 ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                      : 'palette-row border-transparent'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <span className="grid size-5 shrink-0 place-items-center">
                      <GroupIcon group={entry.group} />
                      <span className="sr-only">{entry.group}: </span>
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-[15px] font-medium leading-snug text-[var(--ink-primary)] [overflow-wrap:anywhere]">
                        {entry.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[var(--ink-secondary)]">
                        {entry.subtitle}
                      </span>
                    </span>
                  </span>
                  <span className="flex max-w-[28%] shrink-0 items-center gap-2">
                    {entry.meta && (
                      <span className="hidden truncate font-mono text-xs tabular-nums text-[var(--ink-muted)] sm:inline">
                        {entry.meta}
                      </span>
                    )}
                    <ArrowRight
                      className={`h-3.5 w-3.5 ${
                        isSelected ? 'text-[var(--accent-primary-text)]' : 'text-[var(--ink-muted)]'
                      }`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="hidden shrink-0 items-center justify-between border-t border-[var(--hairline)] bg-[var(--bg-recess)] px-4 py-2 font-mono text-xs text-[var(--ink-secondary)] sm:flex">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded-[5px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded-[5px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5">
                ↵
              </kbd>
              Open
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded-[5px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5">
              Esc
            </kbd>
            Close
          </span>
        </div>
      </div>
    </NativeDialog>
  )
}
