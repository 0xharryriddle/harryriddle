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
  '220',
  '230',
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
    id: 'page-knowledge-lab',
    group: 'Pages',
    title: 'Interactive Visual Lab (/knowledge/lab)',
    subtitle: '32 offline interactive simulations across finance, kernels, and ML',
    meta: 'lab',
    href: '/knowledge/lab',
  },
  {
    id: 'page-knowledge-figures',
    group: 'Pages',
    title: 'Vector Schematic Gallery (/knowledge/figures)',
    subtitle: '22 deterministic SVG architecture and math diagrams',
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
  const previousFocusRef = useRef<HTMLElement | null>(null)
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
    const previous = previousFocusRef.current
    if (previous && typeof previous.focus === 'function') {
      previous.focus()
    }
  }, [setPaletteOpen])

  const openPalette = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null
    setQuery('')
    setActiveIndex(0)
    setPaletteOpen(true)
  }, [setPaletteOpen])

  const selectEntry = useCallback(
    (entry: PaletteEntry) => {
      setPaletteOpen(false)
      setQuery('')
      setActiveIndex(0)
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
    [pathname, router, setPaletteOpen],
  )

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (paletteOpen) {
          closePalette()
        } else {
          openPalette()
        }
      } else if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !paletteOpen &&
        !isEditable
      ) {
        event.preventDefault()
        openPalette()
      } else if (event.key === 'Escape' && paletteOpen) {
        event.preventDefault()
        closePalette()
      }
    }

    window.addEventListener('keydown', onGlobalKeyDown)
    return () => window.removeEventListener('keydown', onGlobalKeyDown)
  }, [paletteOpen, closePalette, openPalette])

  useEffect(() => {
    if (paletteOpen) {
      inputRef.current?.focus()
    }
  }, [paletteOpen])

  useEffect(() => {
    if (paletteOpen) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex, paletteOpen])

  if (!paletteOpen) return null

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredEntries.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filteredEntries.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + filteredEntries.length) % filteredEntries.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const target = filteredEntries[activeIndex]
      if (target) selectEntry(target)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close command palette"
        onClick={closePalette}
        className="fixed inset-0 cursor-default bg-[#070B11]/70"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command search"
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-[0_20px_48px_rgba(0,0,0,0.3)]"
      >
        <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-4 py-3">
          <Search
            className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search systems, papers, honors, knowledge, notes"
            aria-label="Search systems, papers, honors, knowledge, and notes"
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close command search"
            className="press-target rounded-[6px] p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filteredEntries.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--ink-muted)]">No matching entries</p>
          ) : (
            <div role="listbox" aria-label="Search results" className="space-y-0.5">
              {filteredEntries.map((entry, idx) => {
                const isSelected = idx === activeIndex
                return (
                  <button
                    key={entry.id}
                    ref={(el) => {
                      optionRefs.current[idx] = el
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectEntry(entry)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 text-left ${
                      isSelected
                        ? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
                        : 'palette-row text-[var(--ink-secondary)]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                        <GroupIcon group={entry.group} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                          {entry.title}
                        </p>
                        <p className="truncate text-xs text-[var(--ink-muted)]">{entry.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {entry.meta && (
                        <span className="hidden font-mono text-xs text-[var(--ink-muted)] tabular-nums sm:inline">
                          {entry.meta}
                        </span>
                      )}
                      <ArrowRight
                        className={`h-3.5 w-3.5 ${
                          isSelected
                            ? 'text-[var(--accent-primary-text)]'
                            : 'text-[var(--ink-muted)]'
                        }`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--hairline)] bg-[var(--bg-recess)] px-4 py-2 font-mono text-[11px] text-[var(--ink-muted)]">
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
    </div>
  )
}
