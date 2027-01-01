'use client'

import { Check, Send } from 'lucide-react'
import { type FormEvent, useId, useRef, useState } from 'react'

export interface ReaderNoteBoxProps {
  slug: string
  title: string
  pageType: 'blog' | 'knowledge'
}

export function ReaderNoteBox({ slug, title, pageType }: ReaderNoteBoxProps) {
  const headingId = useId()
  const messageId = useId()
  const contactId = useId()
  const honeypotId = useId()
  const helpId = useId()
  const errorId = useId()
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const [message, setMessage] = useState('')
  const [contact, setContact] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle')
  const [errorText, setErrorText] = useState('')

  const trimmedLength = message.trim().length

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'submitting') return
    setErrorText('')

    if (trimmedLength < 8) {
      setStatus('error')
      setErrorText('Please write at least 8 characters so there is enough context to respond.')
      messageRef.current?.focus()
      return
    }
    if (trimmedLength > 2000) {
      setStatus('error')
      setErrorText('Please keep notes to 2,000 characters or fewer.')
      messageRef.current?.focus()
      return
    }

    setStatus('submitting')
    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          pageType,
          title,
          message,
          contact,
          website,
        }),
      })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        error?: string
      } | null

      if (!response.ok || !data?.ok) {
        setStatus('error')
        setErrorText(data?.error || 'Could not deliver your note right now. Please try again.')
        return
      }

      setStatus('sent')
      setMessage('')
      setContact('')
      setWebsite('')
    } catch {
      setStatus('error')
      setErrorText('Network error while sending note. Please try again or reach out on X.')
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-4 sm:p-6"
    >
      <h2 id={headingId} className="font-serif text-2xl font-medium text-[var(--ink-primary)]">
        Reader note
      </h2>
      <p className="mt-2 max-w-[62ch] text-base leading-7 text-[var(--ink-secondary)]">
        Disagree with a claim, spot a flaw in a proof, or have a related project? Send a short
        note. It goes straight to me.
      </p>

      <output className="block text-sm text-[var(--signal-pass)]">
        {status === 'sent' ? (
          <span className="mt-4 inline-flex items-center gap-2 font-medium">
            <Check className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            Note received. Thank you for reading closely.
          </span>
        ) : null}
        {status === 'submitting' ? <span className="sr-only">Sending note</span> : null}
      </output>
      {status === 'sent' ? (
        <button
          type="button"
          onClick={() => {
            setStatus('idle')
            requestAnimationFrame(() => messageRef.current?.focus())
          }}
          className="press-target min-h-11 text-sm text-[var(--accent-primary-text)] underline underline-offset-4"
        >
          Send another note
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={honeypotId}>Website</label>
            <input
              id={honeypotId}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor={messageId} className="block text-sm font-medium text-[var(--ink-primary)]">
              Your note
            </label>
            <p id={helpId} className="mt-1 text-sm text-[var(--ink-muted)]">
              8 to 2,000 characters
            </p>
            <textarea
              ref={messageRef}
              id={messageId}
              readOnly={status === 'submitting'}
              aria-describedby={status === 'error' ? `${helpId} ${errorId}` : helpId}
              aria-invalid={status === 'error' && (trimmedLength < 8 || trimmedLength > 2000)}
              name="message"
              rows={4}
              required
              minLength={8}
              maxLength={2000}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                if (status === 'error') {
                  setStatus('idle')
                  setErrorText('')
                }
              }}
              placeholder="Flag a step, share a counterexample, or link something related…"
              className="mt-2 block w-full resize-y rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-base leading-6 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)]"
            />
          </div>

          <div>
            <label htmlFor={contactId} className="block text-sm font-medium text-[var(--ink-primary)]">
              Your name, email, or X handle (optional)
            </label>
            <input
              id={contactId}
              name="contact"
              readOnly={status === 'submitting'}
              type="text"
              maxLength={160}
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              placeholder="@handle or email if you want a reply"
              className="mt-2 h-11 w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)]"
            />
          </div>

          {status === 'error' && errorText ? (
            <p id={errorId} role="alert" className="text-sm leading-6 text-[var(--accent-primary-text)]">
              {errorText}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
              {trimmedLength}/2000
            </span>
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="press-target inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-4 text-sm font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <span>{status === 'submitting' ? 'Sending…' : 'Send note'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 border-t border-[var(--hairline)] pt-3 text-sm text-[var(--ink-muted)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
        <span>Or reach out directly:</span>
        <a
          href="https://x.com/0xHarryNguyenVN"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-cobalt)] hover:underline"
        >
          X @0xHarryNguyenVN
        </a>
        <a
          href="https://github.com/0xharryriddle"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-cobalt)] hover:underline"
        >
          GitHub
        </a>
      </div>
    </section>
  )
}
