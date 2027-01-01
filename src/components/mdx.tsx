import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import React from 'react'
import remarkGfm from 'remark-gfm'
import { highlight } from 'sugar-high'
import { slugifyHeading } from '@/app/blog/utils'
import { LookaheadTrapPlayground } from '@/components/blog-interactive/lookahead-trap-playground'
import { PassReliabilityPlayground } from '@/components/blog-interactive/pass-reliability-playground'
import { PromptPlaybookVault } from '@/components/blog-interactive/prompt-playbook-vault'
import { QuorumCutoverLab } from '@/components/blog-interactive/quorum-cutover-lab'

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
    <MarkdownTable>
      <thead>
        <tr>{headers}</tr>
      </thead>
      <tbody>{rows}</tbody>
    </MarkdownTable>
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

function Code({ children, className, ...props }: React.HTMLAttributes<HTMLElement>) {
  const rawCode = typeof children === 'string' ? children : String(children ?? '')
  const isBlock = Boolean(className?.includes('language-')) || rawCode.includes('\n')
  if (!isBlock) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    )
  }
  const codeHTML = highlight(rawCode)
  return (
    <code
      className={className}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: sugar-high returns escaped HTML spans for code syntax highlighting
      dangerouslySetInnerHTML={{ __html: codeHTML }}
      {...props}
    />
  )
}

function Pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  return (
    <div className="relative my-6 overflow-hidden rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--code-bg)] text-[#EFECE4]">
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
    info: 'border-[var(--hairline-strong)] border-l-2 border-l-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] text-[var(--ink-primary)]',
    warning:
      'border-[var(--hairline-strong)] border-l-2 border-l-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]',
    danger:
      'border-[var(--hairline-strong)] border-l-2 border-l-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]',
    success:
      'border-[var(--hairline-strong)] border-l-2 border-l-[var(--signal-pass)] bg-[var(--signal-pass-soft)] text-[var(--ink-primary)]',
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
    <div className={`my-6 rounded-[10px] border p-4 ${styles[normalizedType]}`}>
      <div className="flex items-start gap-3">
        <Icon
          aria-hidden="true"
          className={`mt-0.5 h-4 w-4 shrink-0 ${iconClasses[normalizedType]}`}
          strokeWidth={1.75}
        />
        <div className="min-w-0 flex-1 text-base leading-7 text-[var(--ink-secondary)]">
          {children}
        </div>
      </div>
    </div>
  )
}

function MarkdownTable({ children, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="mdx-table-wrap my-6 overflow-x-auto rounded-[10px] border border-[var(--hairline-strong)]">
      <table {...props} className="m-0 w-full min-w-[32rem]">
        {children}
      </table>
    </div>
  )
}

function MarkdownImage({ alt, src, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
  /* eslint-disable @next/next/no-img-element */
  return (
    // biome-ignore lint/performance/noImgElement: MDX markdown images may reference arbitrary external or local SVG paths
    <img
      {...props}
      src={src}
      alt={alt ?? ''}
      loading="lazy"
      className="my-6 w-full rounded-[10px] border border-[var(--hairline-strong)] bg-[#FCFBF8] p-2"
    />
  )
  /* eslint-enable @next/next/no-img-element */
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
    const text = extractText(children).trim()
    const slug = rest.id ?? slugifyHeading(text)
    return React.createElement(
      `h${level}`,
      { className: 'scroll-mt-24', ...rest, id: slug || undefined },
      slug
        ? React.createElement('a', {
            href: `#${slug}`,
            className: 'anchor',
            'aria-label': `Link to ${text || slug}`,
          })
        : null,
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
  img: MarkdownImage,
  table: MarkdownTable,
  a: CustomLink,
  code: Code,
  pre: Pre,
  Table,
  Callout,
  PassReliabilityPlayground,
  PromptPlaybookVault,
  LookaheadTrapPlayground,
  QuorumCutoverLab,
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
