import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LinkBrandIcon } from '@/components/brand-icons'
import { products } from '@/data/products'

interface ProjectPageProps {
  params: { slug: string }
}

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }))
}

export function generateMetadata({ params }: ProjectPageProps) {
  const product = products.find((p) => p.slug === params.slug)
  return product
    ? {
        title: product.name,
        description: product.tagline,
      }
    : {}
}

export default function ProjectDetailPage({ params }: ProjectPageProps) {
  const product = products.find((p) => p.slug === params.slug)

  if (!product) notFound()

  return (
    <article className="mx-auto max-w-4xl px-6 pb-12 pt-10 sm:pt-14 lg:px-10">
      <Link href="/projects" className="editorial-link font-mono text-xs">
        ← All systems
      </Link>

      <header className="mt-10 border-b border-[var(--hairline-strong)] pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
          <span className="inline-flex items-center gap-2.5">
            <span className="catalog-tag">{product.code}</span>
            <span>{product.year}</span>
          </span>
          <span>{product.status}</span>
        </div>

        <h1 className="mt-5 font-display text-3xl font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          {product.name}
        </h1>
        <p className="mt-4 max-w-2xl font-serif text-lg leading-7 text-[var(--ink-secondary)]">
          {product.tagline}
        </p>
        <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
          {product.stack.join(' · ')}
        </p>
      </header>

      {product.screenshot && (
        <div className="mt-8 overflow-hidden rounded-[14px] border border-[var(--hairline-strong)] bg-[var(--code-bg)]">
          <Image
            src={product.screenshot}
            alt={`${product.name} interface screenshot`}
            width={1040}
            height={680}
            loading="eager"
            className="h-auto w-full object-cover object-left-top"
          />
        </div>
      )}

      {product.artwork && !product.screenshot && (
        <div className="mt-8 aspect-[16/10] overflow-hidden rounded-[14px] border border-[var(--hairline-strong)] bg-[var(--bg-recess)]">
          <Image
            src={product.artwork}
            alt={`${product.name} editorial print illustration`}
            width={1200}
            height={750}
            loading="eager"
            unoptimized
            className="h-full w-full object-cover object-center"
          />
        </div>
      )}

      <div className="mt-10 grid gap-8 sm:grid-cols-[8.5rem_1fr]">
        <h2 className="font-mono text-xs text-[var(--ink-muted)] sm:pt-1">Overview</h2>
        <p className="font-serif text-base leading-7 text-[var(--ink-secondary)]">
          {product.summary}
        </p>

        {product.figure && (
          <>
            <h2 className="font-mono text-xs text-[var(--ink-muted)] sm:pt-1">
              System architecture
            </h2>
            <div className="rounded-[10px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-5">
              <Image
                src={product.figure}
                alt={`${product.name} architecture diagram`}
                width={720}
                height={456}
                loading="eager"
                unoptimized={product.figure.endsWith('.svg')}
                className="mx-auto h-auto max-h-64 w-auto"
              />
            </div>
          </>
        )}

        {product.metrics.length > 0 && (
          <>
            <h2 className="font-mono text-xs text-[var(--ink-muted)] sm:pt-1">Measured specs</h2>
            <dl className="surface-veil grid gap-4 rounded-[12px] border border-[var(--hairline-strong)] p-5 sm:grid-cols-3">
              {product.metrics.map((metric) => (
                <div key={metric.label}>
                  <dt className="font-mono text-xs text-[var(--ink-muted)]">{metric.label}</dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-[var(--ink-primary)] tabular-nums">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}

        <h2 className="font-mono text-xs text-[var(--ink-muted)] sm:pt-1">Scope boundary</h2>
        <p className="border-l-2 border-[var(--accent-primary)] pl-4 text-sm leading-6 text-[var(--ink-secondary)]">
          {product.verificationNote}
        </p>
      </div>

      <footer className="mt-12 flex flex-wrap gap-3 border-t border-[var(--hairline)] pt-6 text-sm">
        <a
          href={product.href}
          target="_blank"
          rel="noopener noreferrer"
          className="press-target inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 font-mono text-xs font-medium tracking-[0.03em] text-[var(--accent-primary-ink)] transition-opacity hover:opacity-90"
        >
          <LinkBrandIcon href={product.href} className="h-3.5 w-3.5" />
          <span>
            {product.href.includes('github.com') ? 'Inspect on GitHub ↗' : 'Read writeup ↗'}
          </span>
        </a>
        {product.secondaryHref && (
          <a
            href={product.secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="press-target surface-veil inline-flex h-10 items-center gap-2 rounded-full border border-[var(--hairline-strong)] px-5 font-mono text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
          >
            <LinkBrandIcon href={product.secondaryHref} className="h-3.5 w-3.5" />
            <span>{product.secondaryLabel ?? 'External link'} ↗</span>
          </a>
        )}
      </footer>
    </article>
  )
}
