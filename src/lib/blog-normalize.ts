function cleanImageAltText(rawAlt: string): string {
  const trimmed = rawAlt.trim()
  if (!trimmed) return 'Diagram'

  const looksLikeQuery = /(?:^|&)(?:align|size|caption|sourceTitle|sourceURL|alt)=/i.test(trimmed)

  if (!looksLikeQuery) {
    return trimmed.replace(/\s+/g, ' ')
  }

  const params = new URLSearchParams(trimmed)
  const alt = params.get('alt')?.trim()
  const caption = params.get('caption')?.trim()
  const sourceTitle = params.get('sourceTitle')?.trim()

  const candidate = alt || caption || sourceTitle || 'Diagram'
  return candidate.replace(/\s+/g, ' ').trim()
}

function fixPairedBoldSpans(line: string): string {
  // Collapse adjacent bold delimiters separated only by whitespace ("** **")
  const collapsed = line.replace(/\*\*([ \t]+)\*\*/g, '$1')

  // Pair ** delimiters left-to-right while ignoring inline code spans
  let result = ''
  let i = 0
  let inInlineCode = false

  while (i < collapsed.length) {
    if (collapsed[i] === '`') {
      inInlineCode = !inInlineCode
      result += '`'
      i += 1
      continue
    }

    if (!inInlineCode && collapsed.startsWith('**', i)) {
      // Find matching closing ** outside inline code
      let closeIdx = -1
      let scanCode = false
      for (let j = i + 2; j < collapsed.length; j += 1) {
        if (collapsed[j] === '`') {
          scanCode = !scanCode
          continue
        }
        if (!scanCode && collapsed.startsWith('**', j)) {
          closeIdx = j
          break
        }
      }

      if (closeIdx !== -1) {
        const inner = collapsed.slice(i + 2, closeIdx)
        const leadingSpace = /^[ \t]+/.exec(inner)?.[0] ?? ''
        const trailingSpace = /[ \t]+$/.exec(inner)?.[0] ?? ''
        const core = inner.trim()

        if (!core) {
          result += inner
        } else {
          result += `${leadingSpace}**${core}**${trailingSpace}`
        }

        i = closeIdx + 2
        continue
      }
    }

    result += collapsed[i]
    i += 1
  }

  return result
}

function normalizeProseLine(line: string): string {
  let out = line

  // 1. Unescape Notion image-links:
  //    [!\[alt](imgUrl)\]([linkUrl](linkUrl)) -> ![alt](imgUrl)
  //    [!\[alt](imgUrl)\](linkUrl) -> ![alt](imgUrl)
  out = out.replace(
    /\\?\[!\\?\[([^\]]*)\\?\]\(([^)\s]+)\)\\?\]\(\[[^\]]*\]\([^)]+\)\)/g,
    (_m, alt: string, imgUrl: string) => `![${cleanImageAltText(alt)}](${imgUrl.trim()})`,
  )
  out = out.replace(
    /\\?\[!\\?\[([^\]]*)\\?\]\(([^)\s]+)\)\\?\]\(([^)\s]+)\)/g,
    (_m, alt: string, imgUrl: string) => `![${cleanImageAltText(alt)}](${imgUrl.trim()})`,
  )
  out = out.replace(
    /!\\?\[([^\]]*)\\?\]\(([^)\s]+)\)/g,
    (_m, alt: string, imgUrl: string) => `![${cleanImageAltText(alt)}](${imgUrl.trim()})`,
  )

  // 2. Clean remaining markdown image alt query strings (Hashnode/HackMD metadata)
  out = out.replace(
    /!\[([^\]]*)\]\(([^)\s]+)\)/g,
    (_m, alt: string, imgUrl: string) => `![${cleanImageAltText(alt)}](${imgUrl.trim()})`,
  )

  // 3. Repair broken Discord links and old GitHub username
  out = out.replace(/\[@harrynguyen2107\]\(https?:\/\/@harrynguyen2107\)/gi, '@harrynguyen2107')
  out = out.replace(/https?:\/\/@harrynguyen2107/gi, '@harrynguyen2107')
  out = out.replace(/\bthai-cong-nguyen\b/g, '0xharryriddle')

  // 4. Repair Notion spaced bold markers left-to-right
  out = fixPairedBoldSpans(out)

  return out
}

function normalizeFenceHeader(line: string): string {
  const match = /^(\s*`{3,})\s*([A-Za-z0-9_-]+)(?:\s+.*)?$/.exec(line)
  if (!match) return line

  const [, fence, rawLang] = match
  const langMap: Record<string, string> = {
    rs: 'rust',
    sh: 'bash',
    shell: 'bash',
    ts: 'typescript',
    js: 'javascript',
    py: 'python',
  }
  const normalizedLang = langMap[rawLang.toLowerCase()] ?? rawLang.toLowerCase()
  return `${fence}${normalizedLang}`
}

/**
 * Normalizes Markdown returned by the Notion API (and imported Hashnode/HackMD posts)
 * so it compiles cleanly under MDX + remark-gfm without broken images, bold spans,
 * dead personal handles, or unsupported code-fence metadata.
 */
export function normalizeNotionMarkdown(md: string): string {
  if (!md) return ''

  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const normalized: string[] = []
  let inCodeFence = false

  for (const line of lines) {
    if (/^\s*`{3,}/.test(line)) {
      if (!inCodeFence) {
        inCodeFence = true
        normalized.push(normalizeFenceHeader(line))
      } else {
        inCodeFence = false
        normalized.push(line.trimEnd())
      }
      continue
    }

    normalized.push(inCodeFence ? line : normalizeProseLine(line))
  }

  return normalized.join('\n').trim()
}
