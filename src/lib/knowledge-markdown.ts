import rehypeKatex from 'rehype-katex'
import rehypeStringify from 'rehype-stringify'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import knowledgeIndexJson from '@/data/knowledge-index.json'
import type { KnowledgeIndexData, KnowledgeTocItem } from '@/lib/knowledge-types'

interface HastNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

const knowledgeIndex = knowledgeIndexJson as KnowledgeIndexData

interface ResolverMaps {
  stemMap: Map<string, string>
  folderStemMap: Map<string, string>
  codeMap: Map<string, string>
}

function buildResolverMaps(data: KnowledgeIndexData): ResolverMaps {
  const stemMap = new Map<string, string>()
  const folderStemMap = new Map<string, string>()
  const codeCounts = new Map<string, number>()
  const codeMap = new Map<string, string>()

  for (const note of data.notes) {
    stemMap.set(note.fileTitle.toLowerCase(), note.slug)
    folderStemMap.set(note.relativePath.replace(/\.md$/i, '').toLowerCase(), note.slug)
    if (note.code) {
      codeCounts.set(note.code, (codeCounts.get(note.code) || 0) + 1)
      codeMap.set(note.code, note.slug)
    }
  }

  codeCounts.forEach((count, code) => {
    if (count > 1) codeMap.delete(code)
  })

  return { stemMap, folderStemMap, codeMap }
}

const RESOLVER_MAPS = buildResolverMaps(knowledgeIndex)

function resolveNoteSlug(rawTarget: string): string | null {
  const cleaned = rawTarget
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^(\.\.\/)+/, '')
    .replace(/\.md$/i, '')
    .trim()
  if (!cleaned) return null
  const lower = cleaned.toLowerCase()
  if (RESOLVER_MAPS.folderStemMap.has(lower)) {
    return RESOLVER_MAPS.folderStemMap.get(lower) ?? null
  }
  if (RESOLVER_MAPS.stemMap.has(lower)) {
    return RESOLVER_MAPS.stemMap.get(lower) ?? null
  }
  const base = cleaned.includes('/') ? cleaned.split('/').pop()?.trim().toLowerCase() || '' : lower
  if (base && RESOLVER_MAPS.stemMap.has(base)) {
    return RESOLVER_MAPS.stemMap.get(base) ?? null
  }
  if (RESOLVER_MAPS.codeMap.has(cleaned)) {
    return RESOLVER_MAPS.codeMap.get(cleaned) ?? null
  }
  return null
}

function slugifyHeading(value: string): string {
  return value
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function stripFrontmatter(markdown: string): string {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
}

function safeInlineCode(label: string): string {
  const cleaned = label.replace(/`/g, '').trim()
  return cleaned ? `\`${cleaned}\`` : ''
}

const DOLLAR_SENTINEL = '@@NTC_ESC_DOLLAR@@'

function rewriteMarkdownLink(
  fullMatch: string,
  bang: string,
  label: string,
  rawUrl: string,
  title?: string,
): string {
  const url = rawUrl.trim()
  const titleSuffix = title ? ` "${title}"` : ''

  const figureMatch = url.match(/^\.\.\/assets\/figures\/([A-Za-z0-9_.-]+\.svg)$/)
  if (figureMatch) {
    return `${bang}[${label}](/knowledge-figures/${figureMatch[1]}${titleSuffix})`
  }

  const labMatch = url.match(/^\.\.\/docs\/visual-lab\/index\.html(?:#sim=([a-z0-9-]+))?$/i)
  if (labMatch) {
    const href = labMatch[1]
      ? `/knowledge/lab?sim=${encodeURIComponent(labMatch[1])}`
      : '/knowledge/lab'
    return `${bang}[${label}](${href}${titleSuffix})`
  }

  if (/^\.\.\/docs\/visual-lab\/gallery\.html$/i.test(url)) {
    return `${bang}[${label}](/knowledge/figures${titleSuffix})`
  }

  if (/^https?:\/\/github\.com\/0xharryriddle\/learn-hft/i.test(url)) {
    return label || ''
  }

  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('mailto:') ||
    url.startsWith('#') ||
    url.startsWith('/knowledge')
  ) {
    return fullMatch
  }

  if (/\.md(?:#.*)?$/i.test(url)) {
    const [mdPath, hash] = url.split('#')
    let decoded = mdPath
    try {
      decoded = decodeURIComponent(mdPath)
    } catch {
      decoded = mdPath
    }
    const slug = resolveNoteSlug(decoded)
    if (!slug) {
      return label || ''
    }
    const anchor = hash ? `#${slugifyHeading(hash)}` : ''
    return `${bang}[${label}](/knowledge/${slug}${anchor}${titleSuffix})`
  }

  if (url.startsWith('../assets/') || url.startsWith('../docs/')) {
    return label || ''
  }

  return fullMatch
}

function rewriteInlineSegment(segment: string): string {
  // Rewrite Obsidian wikilinks: [[target#heading|label]] / [[target\|label]] / [[target]]
  const withWiki = segment.replace(/\[\[([^\]]+)\]\]/g, (_, raw: string) => {
    const parts = raw.split(/\\?\|/)
    const targetPart = parts[0] ?? ''
    const [rawTargetRaw, rawHashRaw] = targetPart.split('#')
    const rawTarget = (rawTargetRaw ?? '').replace(/\\+$/, '').trim()
    const rawHash = (rawHashRaw ?? '').trim()

    const rawLabel = parts.length > 1 ? parts.slice(1).join('|').replace(/\\\|/g, '|').trim() : ''
    const fallbackLabel = rawTarget.includes('/')
      ? rawTarget.split('/').pop()?.trim() || rawTarget
      : rawTarget
    const label = rawLabel || fallbackLabel

    const slug = resolveNoteSlug(rawTarget)
    if (!slug) {
      return safeInlineCode(label)
    }
    const anchor = rawHash ? `#${slugifyHeading(rawHash)}` : ''
    const escapedLabel = label.replace(/\[/g, '\\[').replace(/\]/g, '\\]')
    return `[${escapedLabel}](/knowledge/${slug}${anchor})`
  })

  // Guard escaped \$ so remark-math v6 doesn't split inline math spans at currency symbols
  return withWiki.replace(/\\\$/g, DOLLAR_SENTINEL)
}

function rewriteMarkdownLinksInLine(line: string): string {
  // Match markdown links/images even when the link label contains inline code backticks
  const out: string[] = []
  let i = 0
  let plainStart = 0

  while (i < line.length) {
    if (line[i] === '`') {
      let tickEnd = i
      while (tickEnd < line.length && line[tickEnd] === '`') tickEnd++
      const fence = '`'.repeat(tickEnd - i)
      const closeIdx = line.indexOf(fence, tickEnd)
      if (closeIdx !== -1) {
        i = closeIdx + fence.length
        continue
      }
      i = tickEnd
      continue
    }

    const isImg = line[i] === '!' && line[i + 1] === '['
    if (isImg || line[i] === '[') {
      const labelStart = isImg ? i + 2 : i + 1
      let j = labelStart
      while (j < line.length && line[j] !== ']') {
        if (line[j] === '`') {
          let tickEnd = j
          while (tickEnd < line.length && line[tickEnd] === '`') tickEnd++
          const fence = '`'.repeat(tickEnd - j)
          const closeIdx = line.indexOf(fence, tickEnd)
          if (closeIdx !== -1) {
            j = closeIdx + fence.length
            continue
          }
          j = tickEnd
          continue
        }
        if (line[j] === '\\' && j + 1 < line.length) {
          j += 2
          continue
        }
        j++
      }

      if (j < line.length && line[j] === ']' && line[j + 1] === '(') {
        const urlOpen = j + 2
        const urlClose = line.indexOf(')', urlOpen)
        if (urlClose !== -1) {
          const inner = line.slice(urlOpen, urlClose)
          const urlMatch = inner.match(/^([^\s"]+)(?:\s+"([^"]*)")?$/)
          if (urlMatch) {
            const bang = isImg ? '!' : ''
            const label = line.slice(labelStart, j)
            const fullMatch = line.slice(i, urlClose + 1)
            const rewritten = rewriteMarkdownLink(fullMatch, bang, label, urlMatch[1], urlMatch[2])
            if (i > plainStart) out.push(line.slice(plainStart, i))
            out.push(rewritten)
            i = urlClose + 1
            plainStart = i
            continue
          }
        }
      }
    }
    i++
  }

  if (plainStart < line.length) out.push(line.slice(plainStart))
  return out.join('')
}

function rewriteLineOutsideInlineCode(line: string): string {
  // Rewrite markdown links first (handles inline code inside link labels),
  // then rewrite wikilinks and escaped \$ outside standalone inline code spans
  const linkRewritten = rewriteMarkdownLinksInLine(line)
  const parts: string[] = []
  let i = 0
  let plainStart = 0

  while (i < linkRewritten.length) {
    if (linkRewritten[i] === '`') {
      let tickEnd = i
      while (tickEnd < linkRewritten.length && linkRewritten[tickEnd] === '`') tickEnd++
      const tickCount = tickEnd - i
      const fence = '`'.repeat(tickCount)
      const closeIdx = linkRewritten.indexOf(fence, tickEnd)
      if (closeIdx !== -1) {
        if (i > plainStart) {
          parts.push(rewriteInlineSegment(linkRewritten.slice(plainStart, i)))
        }
        parts.push(linkRewritten.slice(i, closeIdx + tickCount))
        i = closeIdx + tickCount
        plainStart = i
        continue
      }
      i = tickEnd
      continue
    }
    i++
  }

  if (plainStart < linkRewritten.length) {
    parts.push(rewriteInlineSegment(linkRewritten.slice(plainStart)))
  }

  return parts.join('')
}

function preprocessKnowledgeMarkdown(rawMarkdown: string): string {
  const withoutFm = stripFrontmatter(rawMarkdown)
  const lines = withoutFm.split(/\r?\n/)
  const out: string[] = []

  let inFence = false
  let fenceChar = ''
  let fenceLen = 0
  let strippedFirstH1 = false

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1]
      if (!inFence) {
        inFence = true
        fenceChar = marker[0]
        fenceLen = marker.length
      } else if (marker[0] === fenceChar && marker.length >= fenceLen) {
        inFence = false
      }
      out.push(line)
      continue
    }

    if (inFence) {
      out.push(line)
      continue
    }

    if (!strippedFirstH1 && /^#\s+/.test(line)) {
      strippedFirstH1 = true
      continue
    }

    // remark-math v6 requires flow math delimiters $$ on their own lines
    const singleLineDisplayMatch = line.match(/^(\s*)\$\$(.+?)\$\$\s*$/)
    if (singleLineDisplayMatch && !singleLineDisplayMatch[2].includes('$$')) {
      const indent = singleLineDisplayMatch[1]
      out.push(`${indent}$$`)
      out.push(`${indent}${rewriteLineOutsideInlineCode(singleLineDisplayMatch[2].trim())}`)
      out.push(`${indent}$$`)
      continue
    }
    const openDisplayMatch = line.match(/^(\s*)\$\$(\S.*)$/)
    if (openDisplayMatch && !openDisplayMatch[2].includes('$$')) {
      out.push(`${openDisplayMatch[1]}$$`)
      out.push(`${openDisplayMatch[1]}${rewriteLineOutsideInlineCode(openDisplayMatch[2])}`)
      continue
    }
    const closeDisplayMatch = line.match(/^(\s*.*\S)\$\$\s*$/)
    if (closeDisplayMatch && !/^\s*\$\$/.test(line)) {
      out.push(rewriteLineOutsideInlineCode(closeDisplayMatch[1]))
      out.push('$$')
      continue
    }

    out.push(rewriteLineOutsideInlineCode(line))
  }

  return out.join('\n')
}

function restoreEscapedDollarsPlugin() {
  return (tree: HastNode) => {
    const walk = (node: HastNode) => {
      if (typeof node.value === 'string' && node.value.includes(DOLLAR_SENTINEL)) {
        const replacement = node.type === 'math' || node.type === 'inlineMath' ? '\\$' : '$'
        node.value = node.value.split(DOLLAR_SENTINEL).join(replacement)
      }
      if (node.children) {
        for (const child of node.children) {
          walk(child)
        }
      }
    }
    walk(tree)
  }
}

function hasClassName(node: HastNode, target: string): boolean {
  const cls = node.properties?.className
  if (Array.isArray(cls)) return cls.includes(target)
  if (typeof cls === 'string') return cls.split(/\s+/).includes(target)
  return false
}

function extractNodeText(node: HastNode): string {
  if (node.type === 'text') return node.value ?? ''
  if (node.type === 'element' && hasClassName(node, 'katex-mathml')) return ''
  if (!node.children) return ''
  return node.children.map((child) => extractNodeText(child)).join('')
}

function createHeadingPlugin(toc: KnowledgeTocItem[]) {
  return () => (tree: HastNode) => {
    const usedIds = new Map<string, number>()

    const walk = (node: HastNode) => {
      if (
        node.type === 'element' &&
        (node.tagName === 'h1' ||
          node.tagName === 'h2' ||
          node.tagName === 'h3' ||
          node.tagName === 'h4')
      ) {
        const text = extractNodeText(node).replace(/\s+/g, ' ').trim()
        const base = slugifyHeading(text) || 'section'
        const seen = usedIds.get(base) ?? 0
        const id = seen === 0 ? base : `${base}-${seen + 1}`
        usedIds.set(base, seen + 1)

        node.properties = { ...(node.properties ?? {}), id }
        if (node.tagName === 'h2' || node.tagName === 'h3') {
          toc.push({
            id,
            text,
            level: node.tagName === 'h2' ? 2 : 3,
          })
        }
      }

      if (node.children) {
        for (const child of node.children) {
          walk(child)
        }
      }
    }

    walk(tree)
  }
}

export async function renderKnowledgeMarkdown(
  rawMarkdown: string,
  _opts: { currentTitle?: string } = {},
): Promise<{ html: string; toc: KnowledgeTocItem[] }> {
  const preprocessed = preprocessKnowledgeMarkdown(rawMarkdown)
  const toc: KnowledgeTocItem[] = []

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(restoreEscapedDollarsPlugin)
    .use(remarkRehype, { allowDangerousHtml: false })
    .use(rehypeKatex, { strict: false })
    .use(createHeadingPlugin(toc))
    .use(rehypeStringify)

  const file = await processor.process(preprocessed)
  return {
    html: String(file),
    toc,
  }
}
