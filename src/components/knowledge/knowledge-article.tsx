import { ArrowLeft, ArrowRight, ChevronRight, List, Play } from 'lucide-react'
import Link from 'next/link'
import type { KnowledgeNoteMeta, KnowledgeTocItem } from '@/lib/knowledge-types'
import { MermaidEnhancer } from './mermaid-enhancer'

interface KnowledgeArticleProps {
  meta: KnowledgeNoteMeta
  html: string
  toc: KnowledgeTocItem[]
  prevMeta: KnowledgeNoteMeta | null
  nextMeta: KnowledgeNoteMeta | null
  siblings: KnowledgeNoteMeta[]
  backlinks: KnowledgeNoteMeta[]
}

const SIM_ACRONYMS = new Set([
  'gpu',
  'llm',
  'kv',
  'rl',
  'ppo',
  'dpo',
  'svd',
  'sde',
  'ou',
  'kl',
  'amm',
  'olap',
  'lsm',
  'hnsw',
  'rrf',
  'usl',
  'ntp',
  'fwer',
  'nvfp4',
  'ssm',
])

function formatSimLabel(simId: string): string {
  return simId
    .split('-')
    .filter(Boolean)
    .map((part) => {
      const lower = part.toLowerCase()
      if (SIM_ACRONYMS.has(lower)) return lower.toUpperCase()
      return part.charAt(0).toUpperCase() + part.slice(1)
    })
    .join(' ')
}

export function KnowledgeArticle({
  meta,
  html,
  toc,
  prevMeta,
  nextMeta,
  siblings,
  backlinks,
}: KnowledgeArticleProps) {
  const eyebrowParts: string[] = []
  if (meta.code) eyebrowParts.push(`Note ${meta.code}`)
  eyebrowParts.push(`${meta.readingMinutes} min read`)
  if (meta.levels.length > 0) eyebrowParts.push(meta.levels.join('–'))

  return (
    <div className="mx-auto w-full max-w-[1320px] px-5 py-10 sm:px-6 lg:px-10">
      <div className="flex items-start gap-8 lg:gap-10">
        {/* Left Sticky Chapter Rail */}
        <aside
          aria-label="Chapter navigation"
          className="sticky top-20 hidden w-60 shrink-0 xl:block"
        >
          <Link
            href="/knowledge"
            className="press-target inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Knowledge Vault</span>
          </Link>

          <div className="mt-5 border-t border-[var(--hairline-strong)] pt-4">
            <p className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
              Chapter {meta.chapterNumber}
            </p>
            <h2 className="mt-1 font-display text-sm font-medium leading-snug text-[var(--ink-primary)]">
              {meta.chapterTitle}
            </h2>
          </div>

          <nav
            aria-label={`Notes in ${meta.chapterTitle}`}
            className="world-panel-scroll mt-4 max-h-[calc(100vh-14rem)] space-y-0.5 overflow-y-auto pr-2"
          >
            {siblings.map((sibling) => {
              const isCurrent = sibling.slug === meta.slug
              return (
                <Link
                  key={sibling.slug}
                  href={`/knowledge/${sibling.slug}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`flex items-baseline gap-2 rounded-[6px] px-2 py-1.5 text-xs leading-snug transition-colors ${
                    isCurrent
                      ? 'bg-[var(--bg-recess)] font-medium text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="w-7 shrink-0 font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                    {sibling.code || '·'}
                  </span>
                  <span className="min-w-0 truncate">{sibling.title}</span>
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Center Monograph Column */}
        <article className="mx-auto min-w-0 w-full max-w-[74ch] flex-1 xl:mx-0">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)]"
          >
            <Link href="/knowledge" className="hover:text-[var(--ink-primary)]">
              Knowledge Vault
            </Link>
            <ChevronRight className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span className="truncate">
              {meta.chapterNumber} {meta.chapterTitle}
            </span>
            {meta.code ? (
              <>
                <ChevronRight className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span className="tabular-nums text-[var(--ink-secondary)]">Note {meta.code}</span>
              </>
            ) : null}
          </nav>

          {/* Header */}
          <header className="border-b border-[var(--hairline-strong)] pb-6">
            <p className="font-mono text-xs tabular-nums text-[var(--accent-primary-text)]">
              {eyebrowParts.join(' · ')}
            </p>
            <h1 className="mt-2.5 font-serif text-[1.95rem] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[2.4rem]">
              {meta.title}
            </h1>

            {meta.tags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {meta.tags.map((tag) => (
                  <span key={tag} className="catalog-tag">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            {/* Interactive Visual Lab Strip */}
            {meta.simIds.length > 0 ? (
              <div
                className="mt-5 flex flex-col gap-2.5 rounded-[10px] border border-[var(--accent-cobalt)] p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-cobalt) 7%, var(--bg-surface))',
                }}
              >
                <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-[var(--ink-primary)]">
                  <Play
                    className="h-3.5 w-3.5 shrink-0 text-[var(--accent-cobalt)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>
                    Interactive {meta.simIds.length === 1 ? 'simulation' : 'simulations'} paired
                    with this monograph
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {meta.simIds.map((simId) => (
                    <Link
                      key={simId}
                      href={`/knowledge/lab?sim=${encodeURIComponent(simId)}`}
                      className="press-target inline-flex items-center gap-1 rounded-[6px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--accent-cobalt)] hover:border-[var(--accent-cobalt)]"
                    >
                      <span>{formatSimLabel(simId)}</span>
                      <ArrowRight
                        className="h-3 w-3 shrink-0"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </header>

          {/* Collapsible TOC for Tablet / Mobile */}
          {toc.length > 0 ? (
            <details className="mt-6 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden">
              <summary className="flex cursor-pointer items-center gap-2 font-mono text-xs font-medium text-[var(--ink-primary)]">
                <List className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>On this page</span>
              </summary>
              <ul className="mt-3 space-y-1.5 border-t border-[var(--hairline)] pt-3 text-xs">
                {toc.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'pl-3' : undefined}>
                    <a
                      href={`#${item.id}`}
                      className="block py-0.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          {/* Monograph Body */}
          <div className="mt-8 min-w-0">
            <MermaidEnhancer hasMermaid={meta.hasMermaid}>
              {/* biome-ignore lint/security/noDangerouslySetInnerHtml: server-rendered markdown HTML sanitized via remark-rehype with allowDangerousHtml: false */}
              <div className="knowledge-prose" dangerouslySetInnerHTML={{ __html: html }} />
            </MermaidEnhancer>
          </div>

          {/* Previous / Next Navigation */}
          {prevMeta || nextMeta ? (
            <nav
              aria-label="Adjacent monographs"
              className="mt-14 grid grid-cols-1 gap-3 border-t border-[var(--hairline-strong)] pt-6 sm:grid-cols-2"
            >
              {prevMeta ? (
                <Link
                  href={`/knowledge/${prevMeta.slug}`}
                  className="press-target group flex min-w-0 flex-col rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--hairline-strong)]"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-muted)]">
                    <ArrowLeft className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span>Previous{prevMeta.code ? ` · Note ${prevMeta.code}` : ''}</span>
                  </span>
                  <span className="mt-1.5 truncate font-serif text-[0.98rem] font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
                    {prevMeta.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextMeta ? (
                <Link
                  href={`/knowledge/${nextMeta.slug}`}
                  className="press-target group flex min-w-0 flex-col items-end rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-4 text-right hover:border-[var(--hairline-strong)]"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-muted)]">
                    <span>Next{nextMeta.code ? ` · Note ${nextMeta.code}` : ''}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 max-w-full truncate font-serif text-[0.98rem] font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
                    {nextMeta.title}
                  </span>
                </Link>
              ) : null}
            </nav>
          ) : null}

          {/* Backlinks: Referenced by */}
          {backlinks.length > 0 ? (
            <section
              aria-labelledby="backlinks-heading"
              className="mt-12 border-t border-[var(--hairline)] pt-6"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  id="backlinks-heading"
                  className="font-display text-sm font-medium text-[var(--ink-primary)]"
                >
                  Referenced by
                </h2>
                <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                  {backlinks.length} {backlinks.length === 1 ? 'note' : 'notes'}
                </span>
              </div>
              <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {backlinks.map((ref) => (
                  <li key={ref.slug} className="min-w-0">
                    <Link
                      href={`/knowledge/${ref.slug}`}
                      className="press-target group flex min-w-0 items-baseline gap-2 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-2 hover:border-[var(--hairline-strong)]"
                    >
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                        {ref.code || '·'}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs font-medium text-[var(--ink-secondary)] group-hover:text-[var(--accent-primary-text)]">
                        {ref.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        {/* Right Sticky TOC Rail */}
        <aside
          aria-label="Table of contents"
          className="sticky top-20 hidden w-56 shrink-0 lg:block"
        >
          {toc.length > 0 ? (
            <div className="border-l border-[var(--hairline)] pl-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                On this page
              </p>
              <nav
                aria-label="Section outline"
                className="world-panel-scroll mt-3 max-h-[calc(100vh-10rem)] space-y-1.5 overflow-y-auto pr-1 text-xs leading-snug"
              >
                {toc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`block text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] ${
                      item.level === 3 ? 'pl-3 text-[11.5px] text-[var(--ink-muted)]' : ''
                    }`}
                  >
                    {item.text}
                  </a>
                ))}
              </nav>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  )
}
