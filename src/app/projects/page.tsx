import Image from 'next/image'
import Link from 'next/link'
import { LinkBrandIcon } from '@/components/brand-icons'
import { products } from '@/data/products'

export const metadata = {
  title: 'Systems',
  description:
    'Six public quantitative engines, post-quantum verification suites, agentic developer tools, and consensus protocols by Nguyen Thai Cong.',
}

export default function ProjectsPage() {
  return (
    <section className="mx-auto max-w-[1160px] px-6 pb-12 pt-12 sm:pt-16 lg:px-10">
      <header className="mb-14 max-w-3xl">
        <p className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.04em] text-[var(--accent-primary-text)]">
          <span className="tick-mark" aria-hidden="true" />
          <span>SYSTEMS ARCHIVE</span>
        </p>
        <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-5xl">
          Systems
        </h1>
        <p className="mt-5 font-editorial text-lg leading-8 text-[var(--ink-secondary)]">
          Six public software systems across quantitative backtesting, post-quantum bridge
          verification, agentic tooling, and consensus migration.
        </p>
      </header>

      <section aria-labelledby="systems-catalog-title">
        <div className="section-heading">
          <h2
            id="systems-catalog-title"
            className="font-serif text-xl font-medium tracking-[-0.01em] text-[var(--ink-primary)]"
          >
            Public Systems Index
          </h2>
          <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            {products.length} entries
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {products.map((product) => {
            const coverSrc = product.artwork ?? product.screenshot
            return (
              <article
                key={product.slug}
                className="surface-veil flex flex-col justify-between rounded-[10px] border border-[var(--hairline-strong)] p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                    <div className="flex items-center gap-2.5">
                      <span className="catalog-tag">{product.code}</span>
                      <span>{product.year}</span>
                    </div>
                    <span>{product.status}</span>
                  </div>

                  {coverSrc && (
                    <Link
                      href={`/projects/${product.slug}`}
                      className="group mb-5 block aspect-[16/10] overflow-hidden rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-recess)]"
                    >
                      <Image
                        src={coverSrc}
                        alt={`${product.name} visual plate`}
                        width={1200}
                        height={750}
                        loading="eager"
                        unoptimized
                        className="gallery-plate-img h-full w-full object-cover object-center transition-[transform,filter] duration-300 dark:brightness-[0.94] dark:group-hover:brightness-100"
                      />
                    </Link>
                  )}

                  <h3 className="font-serif text-xl font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
                    <Link
                      href={`/projects/${product.slug}`}
                      className="transition-colors hover:text-[var(--accent-primary-text)]"
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-[var(--ink-secondary)]">
                    {product.tagline}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  {product.metrics.length > 0 && (
                    <dl className="grid grid-cols-2 gap-3 border-t border-[var(--hairline)] pt-4">
                      {product.metrics.slice(0, 2).map((metric) => (
                        <div key={metric.label}>
                          <dt className="font-mono text-xs text-[var(--ink-muted)]">
                            {metric.label}
                          </dt>
                          <dd className="mt-0.5 font-mono text-sm font-medium text-[var(--ink-primary)] tabular-nums">
                            {metric.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-4 text-sm">
                    <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                      <Link href={`/projects/${product.slug}`} className="accent-link font-medium">
                        Dossier →
                      </Link>
                      <a
                        href={product.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                      >
                        <LinkBrandIcon href={product.href} className="h-3.5 w-3.5" />
                        <span>{product.href.includes('github.com') ? 'GitHub' : 'Writeup'}</span>
                      </a>
                      {product.secondaryHref && (
                        <a
                          href={product.secondaryHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                        >
                          <LinkBrandIcon href={product.secondaryHref} className="h-3.5 w-3.5" />
                          <span>{product.secondaryLabel ?? 'Link'}</span>
                        </a>
                      )}
                    </div>
                    <span className="font-mono text-xs text-[var(--ink-muted)]">
                      {product.stack.slice(0, 3).join(' · ')}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </section>
  )
}
