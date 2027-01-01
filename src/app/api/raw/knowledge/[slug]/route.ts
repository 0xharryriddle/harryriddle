import { getKnowledgeNoteBySlug } from '@/lib/knowledge'

const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || 'https://0xharryriddle.dev').replace(/\/$/, '')

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  const record = getKnowledgeNoteBySlug(params.slug)

  if (!record) {
    return new Response('Knowledge note not found.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }

  const { meta, rawMarkdown } = record
  const headerLines = [
    `# ${meta.title}`,
    '',
    `- Source: ${baseUrl}/knowledge/${meta.slug}`,
    `- Chapter: ${meta.chapterNumber} — ${meta.chapterTitle}`,
    ...(meta.code ? [`- Code: Note ${meta.code}`] : []),
    '',
    '---',
    '',
  ]

  return new Response(`${headerLines.join('\n')}${rawMarkdown}`, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
