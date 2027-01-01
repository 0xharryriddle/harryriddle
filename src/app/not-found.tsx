import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center px-6 py-24 lg:px-10">
      <div className="max-w-md text-center">
        <p className="inline-flex items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
          <span className="reg-mark" aria-hidden="true" />
          Error 404
        </p>
        <h1 className="mt-4 font-serif text-5xl font-medium tracking-[-0.025em] text-[var(--ink-primary)] sm:text-6xl">
          Page not found
        </h1>
        <p className="mt-4 text-sm leading-6 text-[var(--ink-secondary)]">
          The requested path does not exist or has moved. Return to the studio, inspect a public
          system, or read the academic profile.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="press-target inline-flex h-10 items-center rounded-[2px] bg-[var(--ink-primary)] px-4 text-sm font-medium text-[var(--bg-canvas)] hover:opacity-90"
          >
            Studio home
          </Link>
          <Link
            href="/projects"
            className="press-target inline-flex h-10 items-center rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Systems catalog
          </Link>
          <Link
            href="/academic"
            className="press-target inline-flex h-10 items-center rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Academic profile
          </Link>
        </div>
      </div>
    </section>
  )
}
