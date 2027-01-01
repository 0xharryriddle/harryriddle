'use client'

import { BookOpen, Check, Copy, FileText } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

const SITE_ORIGIN = 'https://0xharryriddle.dev'

export interface AgentReadBarProps {
  title: string
  rawUrl: string
  canonicalPath: string
  kindLabel?: string
}

type CopyState =
  | { status: 'idle' | 'pending' | 'copied' }
  | { status: 'manual'; text: string; superseded?: boolean }

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall back to execCommand below for restricted contexts.
  }

  const previous = document.activeElement
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.readOnly = true
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  try {
    textarea.select()
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    textarea.remove()
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
  }
}

function useCopyAction(label: string, rawUrl: string) {
  const [state, setState] = useState<CopyState>({ status: 'idle' })
  const fallbackId = useId()
  const fallbackRef = useRef<HTMLTextAreaElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (state.status !== 'copied') return
    const timer = window.setTimeout(() => setState({ status: 'idle' }), 2200)
    return () => window.clearTimeout(timer)
  }, [state])

  async function copy(text: string) {
    setState({ status: 'pending' })
    const copied = await writeToClipboard(text)
    setState(copied ? { status: 'copied' } : { status: 'manual', text })
  }

  const feedback = (
    <>
      <output className="sr-only">
        {state.status === 'pending' ? `Copying ${label}` : state.status === 'copied' ? `${label} copied` : ''}
      </output>
      {state.status === 'manual' ? (
        <div className="mt-3 rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-3 text-sm leading-6 text-[var(--ink-secondary)]">
          {state.text ? (
            <>
              <p role="alert">
                {state.superseded ? 'Markdown ready. Your clipboard was left unchanged.' : 'Clipboard unavailable.'}
                {' '}Select the {label.toLowerCase()} and copy it manually.
              </p>
              <textarea
                id={fallbackId}
                ref={fallbackRef}
                readOnly
                value={state.text}
                aria-label={`${label} to copy manually`}
                onFocus={(event) => event.currentTarget.select()}
                className="mt-2 block min-h-32 w-full resize-y rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] p-2 font-mono text-sm leading-6 text-[var(--ink-primary)]"
              />
              <button
                type="button"
                aria-controls={fallbackId}
                onClick={() => {
                  fallbackRef.current?.focus()
                  fallbackRef.current?.select()
                }}
                className="mr-5 min-h-11 font-medium text-[var(--accent-primary-text)] hover:underline"
              >
                Select all
              </button>
            </>
          ) : (
            <p role="alert">
              Could not load the Markdown. Try again or{' '}
              <a
                href={rawUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[var(--ink-primary)]"
              >
                open the raw file
              </a>{' '}
              to copy it from a new tab.
            </p>
          )}
          <button
            type="button"
            className="min-h-11 text-[var(--ink-secondary)] hover:underline"
            onClick={() => {
              triggerRef.current?.focus()
              setState({ status: 'idle' })
            }}
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </>
  )

  return { status: state.status, setState, copy, triggerRef, feedback }
}

export function AgentReadBar({ title, rawUrl, canonicalPath, kindLabel }: AgentReadBarProps) {
  const markdown = useCopyAction('Markdown', rawUrl)
  const study = useCopyAction('Study prompt', rawUrl)
  const latestAction = useRef<'markdown' | 'prompt'>('markdown')

  async function handleCopyMarkdown() {
    if (markdown.status === 'pending') return
    latestAction.current = 'markdown'
    markdown.setState({ status: 'pending' })
    try {
      const response = await fetch(rawUrl)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const text = await response.text()
      // A late response must not replace a prompt the reader just copied.
      if (latestAction.current !== 'markdown') {
        markdown.setState({ status: 'manual', text, superseded: true })
        return
      }
      await markdown.copy(text)
    } catch {
      markdown.setState({ status: 'manual', text: '' })
    }
  }

  function handleCopyPrompt() {
    if (study.status === 'pending') return
    latestAction.current = 'prompt'
    const fullRawUrl = `${SITE_ORIGIN}${rawUrl}`
    const fullCanonicalUrl = `${SITE_ORIGIN}${canonicalPath}`
    const prompt = [
      `Read and study "${title}" using the protocol at ${SITE_ORIGIN}/AGENTS-STUDY.md.`,
      `Fetch the raw Markdown directly from: ${fullRawUrl}`,
      `Canonical web edition: ${fullCanonicalUrl}`,
      '',
      'Work through it with me Socratic-style:',
      '1. List the main claims, explicit assumptions, and what is directly measured vs. assumed.',
      '2. Ask me to reconstruct or derive the core mechanism before confirming it.',
      '3. Stress-test one concrete edge case, failure mode, or counterexample.',
      '4. Verify equations, benchmarks, or citations against the text and flag any gap or error.',
      '5. End with one falsifiable test or implementation exercise.',
    ].join('\n')

    return study.copy(prompt)
  }

  const actionClass =
    'press-target inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)] aria-disabled:opacity-60'

  return (
    <fieldset className="mt-5 min-w-0 border-t border-[var(--hairline)] pt-4">
      <legend className="sr-only">{kindLabel} reading tools</legend>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          ref={markdown.triggerRef}
          onClick={handleCopyMarkdown}
          aria-disabled={markdown.status === 'pending'}
          className={actionClass}
        >
          {markdown.status === 'copied' ? (
            <Check className="h-4 w-4 text-[var(--signal-pass)]" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          {markdown.status === 'pending' ? 'Fetching...' : markdown.status === 'copied' ? 'Copied' : 'Copy Markdown'}
        </button>
        <button
          type="button"
          ref={study.triggerRef}
          onClick={handleCopyPrompt}
          aria-disabled={study.status === 'pending'}
          className={actionClass}
        >
          {study.status === 'copied' ? (
            <Check className="h-4 w-4 text-[var(--signal-pass)]" aria-hidden="true" />
          ) : (
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          )}
          {study.status === 'copied' ? 'Prompt copied' : 'Copy AI study prompt'}
        </button>
        <a
          href={rawUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="press-target inline-flex min-h-11 items-center gap-1.5 px-2 text-sm text-[var(--ink-secondary)] hover:text-[var(--accent-primary-text)] hover:underline"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Raw .md
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      {study.feedback}
      {markdown.feedback}
    </fieldset>
  )
}
