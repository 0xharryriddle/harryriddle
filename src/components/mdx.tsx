import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import React from 'react'
import remarkGfm from 'remark-gfm'
import { highlight } from 'sugar-high'

function Table({ data }: { data: { headers: string[]; rows: string[][] } }) {
  const headers = data.headers.map((header, index) => (
    <th key={`header-${header}-${index.toString()}`}>{header}</th>
  ))
  const rows = data.rows.map((row, rowIndex) => (
    <tr key={`row-${rowIndex.toString()}-${row[0] ?? ''}`}>
      {row.map((cell, cellIndex) => (
        <td key={`cell-${rowIndex.toString()}-${cellIndex.toString()}`}>{cell}</td>
      ))}
    </tr>
  ))

  return (
    <table>
      <thead>
        <tr>{headers}</tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  )
}

function CustomLink({
  href,
  children,
  className,
  id,
  title,
  'aria-label': ariaLabel,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (!href) {
    return (
      <span className={className} id={id} title={title}>
        {children}
      </span>
    )
  }

  if (href.startsWith('/')) {
    return (
      <Link href={href} className={className} id={id} title={title} aria-label={ariaLabel}>
        {children}
      </Link>
    )
  }

  if (href.startsWith('#')) {
    return (
      <a href={href} className={className} id={id} title={title} aria-label={ariaLabel} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      id={id}
      title={title}
      aria-label={ariaLabel}
      {...rest}
    >
      {children}
    </a>
  )
}

function RoundedImage({ alt, ...props }: React.ComponentPropsWithoutRef<typeof Image>) {
  return <Image alt={alt ?? ''} className="rounded-lg border border-[var(--hairline)]" {...props} />
}

function Code({ children, ...props }: React.HTMLAttributes<HTMLElement>) {
  const rawCode = typeof children === 'string' ? children : String(children ?? '')
  const codeHTML = highlight(rawCode)
  return (
    <code
      // biome-ignore lint/security/noDangerouslySetInnerHtml: sugar-high returns escaped HTML spans for code syntax highlighting
      dangerouslySetInnerHTML={{ __html: codeHTML }}
      {...props}
    />
  )
}

function Pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  return (
    <div className="relative my-6 overflow-hidden rounded-[3px] border border-[var(--hairline-strong)] bg-[var(--code-bg)] text-[#EFECE4]">
      <div className="prose-scroll overflow-x-auto">
        <pre
          {...props}
          className="m-0 border-0 bg-transparent p-0 font-mono text-sm leading-relaxed shadow-none"
        >
          {children}
        </pre>
      </div>
    </div>
  )
}

type CalloutType = 'info' | 'warning' | 'danger' | 'success'

function Callout({ children, type = 'info' }: { children: React.ReactNode; type?: string }) {
  const styles: Record<CalloutType, string> = {
    info: 'border-[var(--accent-cobalt)]/25 bg-[var(--accent-cobalt-soft)] text-[var(--ink-primary)]',
    warning:
      'border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]',
    danger:
      'border-[var(--accent-secondary)]/55 bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]',
    success: 'border-[var(--signal-pass)]/30 bg-[var(--bg-surface)] text-[var(--ink-primary)]',
  }

  const iconClasses: Record<CalloutType, string> = {
    info: 'text-[var(--accent-cobalt)]',
    warning: 'text-[var(--accent-secondary)]',
    danger: 'text-[var(--accent-secondary)]',
    success: 'text-[var(--signal-pass)]',
  }

  const normalizedType: CalloutType =
    type === 'warning' || type === 'danger' || type === 'success' ? type : 'info'

  const Icon =
    normalizedType === 'warning'
      ? AlertTriangle
      : normalizedType === 'danger'
        ? ShieldAlert
        : normalizedType === 'success'
          ? CheckCircle2
          : Info

  return (
    <div className={`my-6 rounded-[3px] border p-4 ${styles[normalizedType]}`}>
      <div className="flex items-start gap-3">
        <Icon
          aria-hidden="true"
          className={`mt-0.5 h-4 w-4 shrink-0 ${iconClasses[normalizedType]}`}
          strokeWidth={1.75}
        />
        <div className="min-w-0 flex-1 text-sm leading-7 text-[var(--ink-secondary)]">
          {children}
        </div>
      </div>
    </div>
  )
}

function slugify(str: string) {
  return str
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/&/g, '-and-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('')
  }
  if (React.isValidElement(node)) {
    return extractText((node.props as { children?: React.ReactNode }).children)
  }
  return ''
}

function createHeading(level: number) {
  const Heading = ({ children, ...rest }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const slug = slugify(extractText(children))
    return React.createElement(
      `h${level}`,
      { id: slug, ...rest },
      [
        React.createElement('a', {
          href: `#${slug}`,
          key: `link-${slug}`,
          className: 'anchor',
          'aria-label': 'Link to section',
        }),
      ],
      children,
    )
  }

  Heading.displayName = `Heading${level}`

  return Heading
}

const components = {
  h1: createHeading(1),
  h2: createHeading(2),
  h3: createHeading(3),
  h4: createHeading(4),
  h5: createHeading(5),
  h6: createHeading(6),
  Image: RoundedImage,
  a: CustomLink,
  code: Code,
  pre: Pre,
  Table,
  Callout,
}

export function CustomMDX(props: React.ComponentPropsWithoutRef<typeof MDXRemote>) {
  const { options, components: extraComponents, ...rest } = props
  return (
    <MDXRemote
      {...rest}
      options={{
        ...options,
        mdxOptions: {
          ...options?.mdxOptions,
          remarkPlugins: [remarkGfm, ...(options?.mdxOptions?.remarkPlugins ?? [])],
        },
      }}
      components={{ ...components, ...(extraComponents ?? {}) }}
    />
  )
}
