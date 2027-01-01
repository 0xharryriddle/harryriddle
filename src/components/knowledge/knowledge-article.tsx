import { ArrowLeft, ArrowRight, ChevronRight, List, Network, Play } from 'lucide-react'
import Link from 'next/link'
import { AgentReadBar } from '@/components/agent-read-bar'
import { ReaderNoteBox } from '@/components/reader-note-box'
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
  'td',
  'sac',
  'grpo',
  'dsr',
  'svi',
  'pbo',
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
  eyebrowParts.push(`${meta.readingMinutes} min read`)
  if (meta.levels.length > 0) eyebrowParts.push(meta.levels.join('–'))

  const outline =
    toc.length > 0 ? (
      <nav aria-label="Section outline">
        <ul className="text-sm leading-5 [overflow-wrap:anywhere]">
          {toc.map((item) => (
            <li key={item.id} className={item.level === 3 ? 'pl-4' : undefined}>
              <a
                href={`#${item.id}`}
                className="block py-2.5 text-[var(--ink-secondary)] hover:text-[var(--accent-cobalt)] lg:py-1.5"
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    ) : null

  return (
    <div className="mx-auto w-full max-w-[1320px] px-5 py-6 sm:px-6 sm:py-10 lg:px-10">
      <div className="flex items-start gap-8 lg:gap-12">
        {/* Left Sticky Chapter Rail */}
        <aside
          aria-label="Chapter navigation"
          className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] w-60 shrink-0 overflow-y-auto pr-2 xl:block"
        >
          <Link
            href="/knowledge"
            className="press-target inline-flex min-h-11 items-center gap-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Knowledge Vault</span>
          </Link>
          <Link
            href={`/knowledge/graph?focus=${encodeURIComponent(meta.slug)}&mode=local`}
            className="press-target flex min-h-9 items-center gap-1.5 text-xs font-mono text-[var(--accent-cobalt)] hover:underline"
          >
            <Network className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Local Graph</span>
          </Link>

          <div className="mt-3 border-t border-[var(--hairline-strong)] pt-4">
            <p className="font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
              Chapter {meta.chapterNumber}
            </p>
            <h2 className="mt-1 font-serif text-lg font-medium leading-snug text-[var(--ink-primary)]">
              {meta.chapterTitle}
            </h2>
          </div>

          <nav aria-label={`Notes in ${meta.chapterTitle}`} className="mt-4 space-y-1">
            {siblings.map((sibling) => {
              const isCurrent = sibling.slug === meta.slug
              return (
                <Link
                  key={sibling.slug}
                  href={`/knowledge/${sibling.slug}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`flex items-baseline gap-2 rounded-md px-2 py-2 text-sm leading-5 transition-colors ${
                    isCurrent
                      ? 'bg-[var(--bg-recess)] font-medium text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="w-7 shrink-0 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                    {sibling.code || '·'}
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">{sibling.title}</span>
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Center Monograph Column */}
        <article className="mx-auto w-full min-w-0 max-w-[44rem] flex-1 [overflow-wrap:anywhere]">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-[var(--ink-secondary)]"
          >
            <Link
              href="/knowledge"
              className="inline-flex min-h-11 items-center text-[var(--accent-primary-text)] hover:underline"
            >
              Knowledge Vault
            </Link>
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <ChevronRight className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <span>
                {meta.chapterNumber} {meta.chapterTitle}
              </span>
            </span>
            {meta.code ? (
              <span aria-current="page" className="inline-flex items-center gap-1.5 tabular-nums">
                <ChevronRight className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                Note {meta.code}
              </span>
            ) : null}
          </nav>

          {/* Header */}
          <header className="border-b border-[var(--hairline-strong)] pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[13px] leading-5 tabular-nums text-[var(--accent-primary-text)]">
                {eyebrowParts.join(' · ')}
              </p>
              <Link
                href={`/knowledge/graph?focus=${encodeURIComponent(meta.slug)}&mode=local`}
                className="press-target inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--hairline)] px-2.5 font-mono text-xs text-[var(--accent-cobalt)] hover:border-[var(--accent-cobalt)]"
              >
                <Network className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>Local Graph</span>
              </Link>
            </div>
            <h1 className="mt-2.5 font-serif text-[2.1rem] font-medium leading-[1.13] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[2.7rem]">
              {meta.title}
            </h1>

            {meta.tags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[13px] leading-6 text-[var(--ink-muted)]">
                {meta.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            ) : null}

            <AgentReadBar
              title={meta.title}
              rawUrl={`/api/raw/knowledge/${meta.slug}`}
              canonicalPath={`/knowledge/${meta.slug}`}
              kindLabel={meta.code ? `Note ${meta.code}` : 'Monograph'}
            />

            {/* Interactive Visual Lab Strip */}
            {meta.simIds.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--hairline)] pt-4">
                <div className="flex min-w-0 items-center gap-2 text-sm text-[var(--ink-primary)]">
                  <Play
                    className="h-3.5 w-3.5 shrink-0 text-[var(--accent-cobalt)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Interactive {meta.simIds.length === 1 ? 'simulation' : 'simulations'}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {meta.simIds.map((simId) => (
                    <Link
                      key={simId}
                      href={`/knowledge/lab?sim=${encodeURIComponent(simId)}`}
                      className="press-target inline-flex min-h-11 items-center gap-1 rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 py-1 text-sm font-medium text-[var(--accent-cobalt)] hover:border-[var(--accent-cobalt)]"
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
          {outline ? (
            <details className="border-b border-[var(--hairline)] lg:hidden">
              <summary className="cursor-pointer py-3.5 text-sm font-medium text-[var(--ink-primary)]">
                <List
                  className="ml-1 mr-2 inline h-4 w-4 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                On this page ({toc.length})
              </summary>
              <div className="max-h-[50dvh] overflow-y-auto pb-3">{outline}</div>
            </details>
          ) : null}

          {/* Monograph Body */}
          <div className="mt-7 min-w-0 [overflow-wrap:anywhere]">
            <MermaidEnhancer hasMermaid={meta.hasMermaid}>
              {/* biome-ignore lint/security/noDangerouslySetInnerHtml: server-rendered markdown HTML sanitized via remark-rehype with allowDangerousHtml: false */}
              <div className="knowledge-prose" dangerouslySetInnerHTML={{ __html: html }} />
            </MermaidEnhancer>
          </div>

          {/* Reader Feedback */}
          <div className="mt-14 border-t border-[var(--hairline-strong)] pt-6">
            <ReaderNoteBox slug={meta.slug} title={meta.title} pageType="knowledge" />
          </div>

          {/* Previous / Next Navigation */}
          {prevMeta || nextMeta ? (
            <nav
              aria-label="Adjacent monographs"
              className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {prevMeta ? (
                <Link
                  href={`/knowledge/${prevMeta.slug}`}
                  className="press-target group flex min-w-0 flex-col rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--hairline-strong)]"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[13px] text-[var(--ink-muted)]">
                    <ArrowLeft className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span>Previous{prevMeta.code ? ` · Note ${prevMeta.code}` : ''}</span>
                  </span>
                  <span className="mt-1.5 font-serif text-lg font-medium leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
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
                  <span className="inline-flex items-center gap-1 font-mono text-[13px] text-[var(--ink-muted)]">
                    <span>Next{nextMeta.code ? ` · Note ${nextMeta.code}` : ''}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 max-w-full font-serif text-lg font-medium leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-primary-text)]">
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
                  className="font-serif text-2xl font-medium text-[var(--ink-primary)]"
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
                      className="press-target group flex min-h-11 min-w-0 items-baseline gap-2 rounded-md border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-3 hover:border-[var(--hairline-strong)]"
                    >
                      <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {ref.code || '·'}
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-medium text-[var(--ink-secondary)] group-hover:text-[var(--accent-primary-text)]">
                        {ref.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        {outline ? (
          <aside className="sticky top-24 mt-3 hidden max-h-[calc(100dvh-8rem)] w-60 shrink-0 overflow-y-auto border-l border-[var(--hairline)] pl-4 pr-2 lg:block">
            <p className="mb-2 font-mono text-[13px] text-[var(--ink-muted)]">
              On this page ({toc.length})
            </p>
            {outline}
          </aside>
        ) : null}
      </div>
    </div>
  )
}
