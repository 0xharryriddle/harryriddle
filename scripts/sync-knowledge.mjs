import fs from 'node:fs'
import path from 'node:path'

const REPO_ROOT = process.cwd()
const SOURCE_DIR =
  process.env.KNOWLEDGE_SOURCE_DIR ||
  '/home/harry-riddle/dev/github.com/0xharryriddle/harry-learn-everything'

const CONTENT_TARGET = path.join(REPO_ROOT, 'content', 'knowledge')
const EXTENSION_DIR = path.join(REPO_ROOT, 'content', 'knowledge-extensions')
const FIGURES_TARGET = path.join(REPO_ROOT, 'public', 'knowledge-figures')
const LAB_TARGET = path.join(REPO_ROOT, 'public', 'knowledge-lab')
// The portfolio owns the accessible lab shell; only simulation content and assets are synced.
const LAB_SHELL = new Set(['index.html', 'app.js', 'core.js', 'styles.css'])
const INDEX_TARGET = path.join(REPO_ROOT, 'src', 'data', 'knowledge-index.json')

const CHAPTER_DIR_RE = /^\d{2} - /

const TRACK_BY_CHAPTER = {
  '00': 'start-os',
  10: 'math-quant',
  15: 'math-quant',
  30: 'math-quant',
  35: 'math-quant',
  20: 'hft-exchange',
  60: 'hft-exchange',
  40: 'distributed-ai',
  65: 'distributed-ai',
  68: 'distributed-ai',
  69: 'distributed-ai',
  85: 'distributed-ai',
  70: 'fintech',
  80: 'fintech',
  50: 'practice-interview',
  90: 'practice-interview',
  95: 'practice-interview',
}

function slugify(value) {
  return value
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function resetDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true })
  fs.mkdirSync(dirPath, { recursive: true })
}

function stripQuotes(value) {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim()
  }
  return trimmed
}

function parseYamlArrayInline(raw) {
  const inner = raw.trim()
  if (!inner.startsWith('[') || !inner.endsWith(']')) return []
  return inner
    .slice(1, -1)
    .split(',')
    .map((item) => stripQuotes(item))
    .filter(Boolean)
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) {
    return { data: {}, body: content }
  }
  const rawFm = match[1]
  const body = content.slice(match[0].length)
  const data = {}
  const lines = rawFm.split(/\r?\n/)

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (!kv) continue
    const [, key, restRaw] = kv
    const rest = restRaw.trim()

    if (rest === '') {
      const items = []
      while (i + 1 < lines.length && /^\s*-\s+/.test(lines[i + 1])) {
        i++
        items.push(stripQuotes(lines[i].replace(/^\s*-\s+/, '')))
      }
      if (items.length > 0) data[key] = items
      continue
    }

    if (rest.startsWith('[') && rest.endsWith(']')) {
      data[key] = parseYamlArrayInline(rest)
      continue
    }

    data[key] = stripQuotes(rest)
  }

  return { data, body }
}

function stripCodeFences(markdown) {
  const lines = markdown.split(/\r?\n/)
  const out = []
  let inFence = false
  let fenceChar = ''
  let fenceLen = 0

  for (const line of lines) {
    const fm = line.match(/^\s*(`{3,}|~{3,})/)
    if (fm) {
      if (!inFence) {
        inFence = true
        fenceChar = fm[1][0]
        fenceLen = fm[1].length
      } else if (fm[1][0] === fenceChar && fm[1].length >= fenceLen) {
        inFence = false
      }
      continue
    }
    if (!inFence) out.push(line)
  }
  return out.join('\n')
}

function stripInlineCode(text) {
  return text.replace(/`+[^`\n]*`+/g, ' ')
}

function extractFirstH1(bodyWithoutFences) {
  const match = bodyWithoutFences.match(/^#\s+(.+?)\s*#*\s*$/m)
  return match ? match[1].trim() : null
}

function cleanInlineMarkdown(text) {
  return text
    .replace(/\[\[([^\]]+)\]\]/g, (_, raw) => {
      const parts = raw.split(/\\?\|/)
      const label = parts.length > 1 ? parts.slice(1).join(' ') : parts[0].split('#')[0]
      const cleaned = label.replace(/\\+$/, '').trim()
      return cleaned.includes('/') ? cleaned.split('/').pop().trim() : cleaned
    })
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\$\$([^$]+)\$\$/g, ' ')
    .replace(/\$(\\[A-Za-z]+|[A-Za-z0-9_{}^+\-*/=<>().\s]+?)\$/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractSummary(body) {
  const lines = body.split(/\r?\n/)
  let inFence = false
  let fenceChar = ''
  let fenceLen = 0
  let paragraphLines = []

  const flush = () => {
    if (paragraphLines.length === 0) return null
    const raw = paragraphLines.join(' ').trim()
    paragraphLines = []
    if (!raw) return null
    const cleaned = cleanInlineMarkdown(raw)
    if (cleaned.length < 24) return null
    if (/^(level|status|updated|created|tags|prerequisites?|source|tl;?dr)\s*:/i.test(cleaned)) {
      return null
    }
    return truncateSummary(cleaned, 180)
  }

  for (const line of lines) {
    const trimmed = line.trim()
    const fm = trimmed.match(/^(`{3,}|~{3,})/)
    if (fm) {
      const candidate = flush()
      if (candidate) return candidate
      if (!inFence) {
        inFence = true
        fenceChar = fm[1][0]
        fenceLen = fm[1].length
      } else if (fm[1][0] === fenceChar && fm[1].length >= fenceLen) {
        inFence = false
      }
      continue
    }
    if (inFence) continue

    const isBlockBoundary =
      trimmed === '' ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('>') ||
      trimmed.startsWith('|') ||
      trimmed.startsWith('![') ||
      trimmed.startsWith('$$') ||
      trimmed.startsWith('<') ||
      /^[-*_]{3,}$/.test(trimmed) ||
      /^([-*+]|\d+[.)])\s+/.test(trimmed)

    if (isBlockBoundary) {
      const candidate = flush()
      if (candidate) return candidate
      continue
    }

    paragraphLines.push(trimmed)
  }

  return flush() || ''
}

function truncateSummary(text, maxLen) {
  if (text.length <= maxLen) return text
  const sentenceEnd = text.slice(0, maxLen + 1).search(/[.!?](?:\s|$)/)
  if (sentenceEnd >= 60) {
    return text.slice(0, sentenceEnd + 1).trim()
  }
  const cut = text.slice(0, maxLen)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}…`
}

function detectMath(bodyWithoutFences) {
  const noInlineCode = stripInlineCode(bodyWithoutFences)
  if (/\$\$[\s\S]+?\$\$/.test(noInlineCode)) return true

  const inlineMathRe = /(?<![\\$])\$(?!\s)([^$\n]+?)(?<!\s)(?<!\\)\$(?![\dA-Za-z])/g
  for (const match of noInlineCode.matchAll(inlineMathRe)) {
    const inner = match[1].trim()
    if (!inner) continue
    // Ignore currency amounts such as "$1,900, $2" or "$10 + referral; trần lab dưới $1"
    if (/^\d[\d,.]*(?:\s|$)/.test(inner)) continue
    if (/\\/.test(inner)) return true
    if (/[_^=<>+*/]|^[A-Za-z]$|^[A-Za-z]\([^)]*\)$|^[A-Za-z]_[A-Za-z0-9]+$/.test(inner)) {
      return true
    }
  }
  return false
}

function countWords(bodyWithoutFences) {
  const cleaned = bodyWithoutFences
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[#>*_|`~]+/g, ' ')
  const tokens = cleaned.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)
  return tokens ? tokens.length : 0
}

function extractNoteRefs(bodyWithoutFences, resolver) {
  const noInlineCode = stripInlineCode(bodyWithoutFences)
  const targets = new Set()

  for (const match of noInlineCode.matchAll(/\[\[([^\]]+)\]\]/g)) {
    const parts = match[1].split(/\\?\|/)
    const rawTarget = parts[0].split('#')[0].replace(/\\+$/, '').trim()
    if (!rawTarget) continue
    const slug = resolver(rawTarget)
    if (slug) targets.add(slug)
  }

  for (const match of noInlineCode.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const url = match[1].trim()
    if (
      /^https?:|^mailto:|^#|^\/knowledge/.test(url) ||
      url.startsWith('../assets/') ||
      url.startsWith('../docs/')
    ) {
      continue
    }
    if (/\.md(?:#.*)?$/i.test(url)) {
      const decoded = decodeURIComponent(url.split('#')[0]).replace(/\.md$/i, '')
      const slug = resolver(decoded)
      if (slug) targets.add(slug)
    }
  }

  return targets
}

function buildThemeInitScript() {
  return [
    '<script>',
    '(function(){',
    'try{',
    'var p=new URLSearchParams(window.location.search);',
    'var q=p.get("theme");',
    'var t=(q==="light"||q==="dark")?q:localStorage.getItem("ntc-theme");',
    'document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light");',
    '}catch(e){',
    'document.documentElement.setAttribute("data-theme","light");',
    '}',
    '})();',
    '</script>',
  ].join('')
}

function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`Source directory not found: ${SOURCE_DIR}`)
  }

  for (const file of LAB_SHELL) {
    if (!fs.existsSync(path.join(LAB_TARGET, file))) {
      throw new Error(`Restore the portfolio lab shell public/knowledge-lab/${file} before syncing`)
    }
  }
  resetDir(CONTENT_TARGET)
  resetDir(FIGURES_TARGET)
  for (const file of fs.readdirSync(LAB_TARGET)) {
    if (!LAB_SHELL.has(file)) fs.rmSync(path.join(LAB_TARGET, file), { recursive: true, force: true })
  }
  fs.mkdirSync(path.dirname(INDEX_TARGET), { recursive: true })

  const extNotesDir = path.join(EXTENSION_DIR, 'notes')
  const chapterFolderSet = new Set(
    fs
      .readdirSync(SOURCE_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && CHAPTER_DIR_RE.test(entry.name))
      .map((entry) => entry.name),
  )
  if (fs.existsSync(extNotesDir)) {
    for (const entry of fs.readdirSync(extNotesDir, { withFileTypes: true })) {
      if (entry.isDirectory() && CHAPTER_DIR_RE.test(entry.name)) {
        chapterFolderSet.add(entry.name)
      }
    }
  }
  const chapterDirs = [...chapterFolderSet].sort((a, b) => a.localeCompare(b))

  const rawNotes = []
  const usedSlugs = new Set()
  const chapters = []

  for (const folder of chapterDirs) {
    const numberMatch = folder.match(/^(\d{2})\s*-\s*(.+)$/)
    if (!numberMatch) continue
    const [, chapterNumber, chapterTitle] = numberMatch
    const track = TRACK_BY_CHAPTER[chapterNumber]
    if (!track) {
      throw new Error(`No track mapping configured for chapter folder: ${folder}`)
    }
    const chapterId = slugify(folder)
    const dstChapterDir = path.join(CONTENT_TARGET, folder)
    fs.mkdirSync(dstChapterDir, { recursive: true })

    // Strictly copy ONLY top-level .md files (excludes external/my-os/ and *.json);
    // local extensions overlay upstream notes on filename collision.
    const fileSources = new Map()
    for (const rootDir of [SOURCE_DIR, extNotesDir]) {
      const candidateDir = path.join(rootDir, folder)
      if (!fs.existsSync(candidateDir)) continue
      for (const entry of fs.readdirSync(candidateDir, { withFileTypes: true })) {
        if (entry.isFile() && entry.name.endsWith('.md')) {
          fileSources.set(entry.name, path.join(candidateDir, entry.name))
        }
      }
    }

    const mdEntries = [...fileSources.entries()]
      .map(([fileName, srcFile]) => ({ fileName, srcFile }))
      .sort((a, b) => {
        const na = a.fileName.match(/^(\d+)/)
        const nb = b.fileName.match(/^(\d+)/)
        if (na && nb) {
          const diff = Number(na[1]) - Number(nb[1])
          if (diff !== 0) return diff
        }
        return a.fileName.localeCompare(b.fileName)
      })

    chapters.push({
      id: chapterId,
      folder,
      number: chapterNumber,
      title: chapterTitle.trim(),
      track,
      noteCount: mdEntries.length,
    })

    for (const { fileName, srcFile } of mdEntries) {
      const dstFile = path.join(dstChapterDir, fileName)
      const rawContent = fs.readFileSync(srcFile, 'utf8')
      fs.writeFileSync(dstFile, rawContent, 'utf8')

      const fileTitle = fileName.replace(/\.md$/, '')
      let slug = slugify(fileTitle)
      if (usedSlugs.has(slug)) {
        slug = `${chapterNumber}-${slug}`
      }
      let suffix = 2
      const baseSlug = slug
      while (usedSlugs.has(slug)) {
        slug = `${baseSlug}-${suffix++}`
      }
      usedSlugs.add(slug)

      const { data: fm, body } = parseFrontmatter(rawContent)
      const bodyWithoutFences = stripCodeFences(body)
      const codeMatch = fileTitle.match(/^(\d{2,3})\s*-\s*/)
      const code = codeMatch ? codeMatch[1] : ''
      const title =
        extractFirstH1(bodyWithoutFences) ||
        (typeof fm.title === 'string' && fm.title.trim()) ||
        fileTitle
      const levels = Array.isArray(fm.levels)
        ? fm.levels
        : typeof fm.levels === 'string'
          ? [fm.levels]
          : []
      const tags = Array.isArray(fm.tags)
        ? fm.tags
        : typeof fm.tags === 'string'
          ? [fm.tags]
          : []
      const aliases = Array.isArray(fm.aliases)
        ? fm.aliases
        : typeof fm.aliases === 'string'
          ? [fm.aliases]
          : []
      const updated = typeof fm.updated === 'string' && fm.updated ? fm.updated : undefined

      const wordCount = countWords(bodyWithoutFences)
      const readingMinutes = Math.max(1, Math.round(wordCount / 220))
      const hasMath = detectMath(bodyWithoutFences)
      const hasMermaid = /^```mermaid\b/m.test(body)

      const figures = [
        ...new Set(
          [...bodyWithoutFences.matchAll(/assets\/figures\/([A-Za-z0-9_.-]+\.svg)/g)].map(
            (m) => m[1],
          ),
        ),
      ].sort()

      const simIds = [
        ...new Set(
          [...bodyWithoutFences.matchAll(/visual-lab\/index\.html#sim=([a-z0-9-]+)/gi)].map((m) =>
            m[1].toLowerCase(),
          ),
        ),
      ].sort()

      rawNotes.push({
        slug,
        code,
        title,
        fileTitle,
        chapterId,
        chapterNumber,
        chapterTitle: chapterTitle.trim(),
        track,
        levels,
        tags,
        aliases,
        summary: extractSummary(body),
        wordCount,
        readingMinutes,
        updated,
        hasMath,
        hasMermaid,
        figures,
        simIds,
        relativePath: `${folder}/${fileName}`,
        bodyWithoutFences,
      })
    }
  }

  // Build wikilink resolver maps: exact stem, folder-qualified, unambiguous code, aliases
  const stemMap = new Map()
  const folderStemMap = new Map()
  const codeCounts = new Map()
  const codeMap = new Map()
  const aliasMap = new Map()
  const relPathMap = new Map()

  for (const note of rawNotes) {
    stemMap.set(note.fileTitle.toLowerCase(), note.slug)
    folderStemMap.set(`${note.relativePath.replace(/\.md$/, '')}`.toLowerCase(), note.slug)
    relPathMap.set(note.relativePath.toLowerCase(), note.slug)
    if (note.code) {
      codeCounts.set(note.code, (codeCounts.get(note.code) || 0) + 1)
      codeMap.set(note.code, note.slug)
    }
    for (const alias of note.aliases) {
      const key = alias.toLowerCase().trim()
      if (key && !aliasMap.has(key)) aliasMap.set(key, note.slug)
    }
  }

  for (const [code, count] of codeCounts.entries()) {
    if (count > 1) codeMap.delete(code)
  }

  const resolveTarget = (rawTarget) => {
    const cleaned = rawTarget
      .replace(/\\/g, '/')
      .replace(/^\.\//, '')
      .replace(/^(\.\.\/)+/, '')
      .replace(/\.md$/i, '')
      .trim()
    if (!cleaned) return null
    const lower = cleaned.toLowerCase()
    if (folderStemMap.has(lower)) return folderStemMap.get(lower)
    if (stemMap.has(lower)) return stemMap.get(lower)
    const base = cleaned.includes('/') ? cleaned.split('/').pop().trim().toLowerCase() : lower
    if (stemMap.has(base)) return stemMap.get(base)
    if (codeMap.has(cleaned)) return codeMap.get(cleaned)
    if (aliasMap.has(lower)) return aliasMap.get(lower)
    if (aliasMap.has(base)) return aliasMap.get(base)
    return null
  }

  // Compute outgoing and reverse backlink slugs
  const outgoingBySlug = new Map()
  const backlinksBySlug = new Map()
  for (const note of rawNotes) {
    outgoingBySlug.set(note.slug, new Set())
    backlinksBySlug.set(note.slug, new Set())
  }

  for (const note of rawNotes) {
    const refs = extractNoteRefs(note.bodyWithoutFences, resolveTarget)
    refs.delete(note.slug)
    outgoingBySlug.set(note.slug, refs)
    for (const targetSlug of refs) {
      backlinksBySlug.get(targetSlug)?.add(note.slug)
    }
  }

  // Copy SVG figures (upstream + local knowledge extensions)
  const srcFiguresDir = path.join(SOURCE_DIR, 'assets', 'figures')
  const extFiguresDir = path.join(EXTENSION_DIR, 'figures')
  const figureSources = new Map()
  for (const dir of [srcFiguresDir, extFiguresDir]) {
    if (!fs.existsSync(dir)) continue
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith('.svg')) {
        figureSources.set(f, path.join(dir, f))
      }
    }
  }
  const svgFiles = [...figureSources.keys()].sort()
  for (const svg of svgFiles) {
    fs.copyFileSync(figureSources.get(svg), path.join(FIGURES_TARGET, svg))
  }

  // Copy & rewrite docs/visual-lab/* and extension lab scripts
  const srcLabDir = path.join(SOURCE_DIR, 'docs', 'visual-lab')
  const extLabDir = path.join(EXTENSION_DIR, 'lab')
  const labSources = new Map()
  for (const file of fs.readdirSync(srcLabDir).sort()) {
    if (LAB_SHELL.has(file)) continue
    const srcPath = path.join(srcLabDir, file)
    if (fs.statSync(srcPath).isFile()) {
      labSources.set(file, srcPath)
    }
  }
  if (fs.existsSync(extLabDir)) {
    for (const file of fs.readdirSync(extLabDir).sort()) {
      if (LAB_SHELL.has(file) || !file.endsWith('.js')) continue
      const srcPath = path.join(extLabDir, file)
      if (fs.statSync(srcPath).isFile()) {
        labSources.set(file, srcPath)
      }
    }
  }
  const themeInitScript = buildThemeInitScript()
  let totalSimulations = 0

  for (const [file, srcPath] of [...labSources.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const dstPath = path.join(LAB_TARGET, file)

    if (file === 'gallery.html') {
      let html = fs.readFileSync(srcPath, 'utf8')
      html = html.replace('<html lang="vi" data-theme="dark">', '<html lang="vi" data-theme="light">')
      html = html.replace('</head>', `  ${themeInitScript}\n</head>`)
      html = html.replaceAll('../../assets/figures/', '/knowledge-figures/')
      fs.writeFileSync(dstPath, html, 'utf8')
      continue
    }

    if (file.startsWith('sims-') && file.endsWith('.js')) {
      let js = fs.readFileSync(srcPath, 'utf8')
      const simMatches = js.match(/\bregister\s*\(\s*\{/g)
      totalSimulations += simMatches ? simMatches.length : 0

      js = js.replace(/noteHref:\s*(["'])([^"']+)\1/g, (_, quote, rawHref) => {
        const decoded = decodeURIComponent(rawHref).replace(/^\.\.\/\.\.\//, '')
        const slug = relPathMap.get(decoded.toLowerCase()) || resolveTarget(decoded)
        const target = slug ? `/knowledge/${slug}` : '/knowledge'
        return `noteHref: ${quote}${target}${quote}`
      })
      fs.writeFileSync(dstPath, js, 'utf8')
      continue
    }

    fs.copyFileSync(srcPath, dstPath)
  }

  const notes = rawNotes.map((note) => {
    const out = {
      slug: note.slug,
      code: note.code,
      title: note.title,
      fileTitle: note.fileTitle,
      chapterId: note.chapterId,
      chapterNumber: note.chapterNumber,
      chapterTitle: note.chapterTitle,
      track: note.track,
      levels: note.levels,
      tags: note.tags,
      summary: note.summary,
      wordCount: note.wordCount,
      readingMinutes: note.readingMinutes,
      ...(note.updated ? { updated: note.updated } : {}),
      hasMath: note.hasMath,
      hasMermaid: note.hasMermaid,
      figures: note.figures,
      simIds: note.simIds,
      outgoingSlugs: [...(outgoingBySlug.get(note.slug) || [])].sort(),
      backlinkSlugs: [...(backlinksBySlug.get(note.slug) || [])].sort(),
      relativePath: note.relativePath,
    }
    return out
  })

  const totalWords = notes.reduce((acc, note) => acc + note.wordCount, 0)
  const indexData = {
    generatedAt: new Date().toISOString(),
    totalNotes: notes.length,
    totalWords,
    totalFigures: svgFiles.length,
    totalSimulations,
    chapters,
    notes,
  }

  fs.writeFileSync(INDEX_TARGET, `${JSON.stringify(indexData, null, 2)}\n`, 'utf8')

  console.log(
    `Synced ${notes.length} notes (${chapters.length} chapters, ${totalWords} words), ${svgFiles.length} figures, ${totalSimulations} simulations.`,
  )
}

main()
