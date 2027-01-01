import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'

export const dynamic = 'force-dynamic'

const NOTES_FILE = '/tmp/ntc-reader-notes.jsonl'
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 5

const rateBuckets = new Map<string, number[]>()
let sessionCount = 0

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (forwarded) return forwarded
  const realIp = request.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp
  return 'unknown'
}

function isRateLimited(ip: string, now: number): boolean {
  if (rateBuckets.size > 500) {
    for (const [key, timestamps] of Array.from(rateBuckets.entries())) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS)
      if (fresh.length === 0) rateBuckets.delete(key)
      else rateBuckets.set(key, fresh)
    }
  }

  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS)
  if (recent.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, recent)
    return true
  }

  recent.push(now)
  rateBuckets.set(ip, recent)
  return false
}

async function countStoredNotes(): Promise<number> {
  try {
    const content = await fs.readFile(NOTES_FILE, 'utf8')
    return content
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean).length
  } catch {
    return 0
  }
}

export async function GET() {
  const count = await countStoredNotes()
  return Response.json({ ok: true, count }, { status: 200 })
}

export async function POST(request: Request) {
  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON body.' }, { status: 400 })
  }

  if (!payload || typeof payload !== 'object') {
    return Response.json(
      { ok: false, error: 'Request body must be a JSON object.' },
      { status: 400 },
    )
  }

  const record = payload as Record<string, unknown>

  // Honeypot trap: succeed silently without storing or logging.
  if (typeof record.website === 'string' && record.website.trim().length > 0) {
    return Response.json({ ok: true }, { status: 200 })
  }

  const ip = getClientIp(request)
  if (isRateLimited(ip, Date.now())) {
    return Response.json(
      { ok: false, error: 'Too many notes sent recently. Please try again in a few minutes.' },
      { status: 429 },
    )
  }

  const slug = typeof record.slug === 'string' ? record.slug.trim() : ''
  const pageType = record.pageType
  const title = typeof record.title === 'string' ? record.title.trim() : ''
  const message = typeof record.message === 'string' ? record.message.trim() : ''
  const contact = typeof record.contact === 'string' ? record.contact.trim() : ''

  if (!slug || slug.length > 160) {
    return Response.json({ ok: false, error: 'Invalid page slug.' }, { status: 400 })
  }
  if (pageType !== 'blog' && pageType !== 'knowledge') {
    return Response.json(
      { ok: false, error: 'pageType must be "blog" or "knowledge".' },
      { status: 400 },
    )
  }
  if (message.length < 8 || message.length > 2000) {
    return Response.json(
      { ok: false, error: 'Note must be between 8 and 2,000 characters.' },
      { status: 400 },
    )
  }
  if (contact.length > 160) {
    return Response.json(
      { ok: false, error: 'Contact field must be 160 characters or fewer.' },
      { status: 400 },
    )
  }
  if (title.length > 240) {
    return Response.json(
      { ok: false, error: 'Title field must be 240 characters or fewer.' },
      { status: 400 },
    )
  }

  const entry = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    slug,
    pageType,
    ...(title ? { title } : {}),
    message,
    ...(contact ? { contact } : {}),
  }

  const webhookUrl = process.env.PORTFOLIO_NOTE_WEBHOOK_URL?.trim()
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `[${pageType}] ${title || slug}\n${message}${contact ? `\n— ${contact}` : ''}`,
          note: entry,
        }),
        signal: AbortSignal.timeout(5000),
      })
    } catch {
      // Delivery continues via /tmp append and structured log.
    }
  }

  try {
    await fs.appendFile(NOTES_FILE, `${JSON.stringify(entry)}\n`, 'utf8')
  } catch {
    // Serverless read-only fallback handled by structured log below.
  }

  console.info('[reader-note]', JSON.stringify(entry))
  sessionCount += 1
  const storedCount = await countStoredNotes()

  return Response.json(
    {
      ok: true,
      delivered: true,
      sessionCount: Math.max(storedCount, sessionCount),
    },
    { status: 200 },
  )
}
