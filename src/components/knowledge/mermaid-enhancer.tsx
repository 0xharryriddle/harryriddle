'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/components/theme-provider'

interface MermaidEnhancerProps {
  hasMermaid: boolean
  children: React.ReactNode
}

let mermaidRenderSeq = 0

function collectMermaidBlocks(root: HTMLElement): HTMLElement[] {
  const codeNodes = Array.from(
    root.querySelectorAll<HTMLElement>(
      'pre > code.language-mermaid, pre > code[class*="language-mermaid"]',
    ),
  )
  const pres: HTMLElement[] = []
  for (const code of codeNodes) {
    const pre = code.parentElement
    if (pre && pre.tagName === 'PRE' && !pres.includes(pre)) {
      pres.push(pre)
    }
  }
  return pres
}

function getOrCreateWrapper(pre: HTMLElement): HTMLDivElement {
  const next = pre.nextElementSibling
  if (next instanceof HTMLDivElement && next.classList.contains('knowledge-mermaid')) {
    return next
  }
  const wrapper = document.createElement('div')
  wrapper.className = 'knowledge-mermaid'
  wrapper.setAttribute('role', 'img')
  wrapper.setAttribute('aria-label', 'Diagram rendered from Mermaid source')
  pre.insertAdjacentElement('afterend', wrapper)
  return wrapper
}

export function MermaidEnhancer({ hasMermaid, children }: MermaidEnhancerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()

  useEffect(() => {
    const root = containerRef.current
    if (!hasMermaid || !root) return

    let cancelled = false

    async function enhance() {
      if (!root) return
      const blocks = collectMermaidBlocks(root)
      if (blocks.length === 0) return

      try {
        const { default: mermaid } = await import('mermaid')
        if (cancelled) return

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: theme === 'dark' ? 'dark' : 'neutral',
          fontFamily: 'var(--font-mono), monospace',
        })

        for (const pre of blocks) {
          if (cancelled) return
          const codeEl = pre.querySelector('code')
          const source =
            pre.getAttribute('data-mermaid-source') ?? codeEl?.textContent?.trim() ?? ''
          if (!source) continue

          if (!pre.hasAttribute('data-mermaid-source')) {
            pre.setAttribute('data-mermaid-source', source)
          }

          mermaidRenderSeq += 1
          const renderId = `knowledge-mermaid-${mermaidRenderSeq}`

          try {
            const { svg } = await mermaid.render(renderId, source)
            if (cancelled) return

            const parser = new DOMParser()
            const parsed = parser.parseFromString(svg, 'image/svg+xml')
            const hasError = parsed.querySelector('parsererror') !== null
            const svgEl = parsed.documentElement

            if (hasError || svgEl.tagName.toLowerCase() !== 'svg') {
              throw new Error('Invalid Mermaid SVG output')
            }

            svgEl.setAttribute(
              'style',
              `${svgEl.getAttribute('style') ?? ''};max-width:100%;height:auto;`,
            )

            const wrapper = getOrCreateWrapper(pre)
            wrapper.replaceChildren(document.importNode(svgEl, true))
            pre.setAttribute('hidden', '')
          } catch {
            // Preserve the original code block when diagram syntax fails to render
            const next = pre.nextElementSibling
            if (next instanceof HTMLDivElement && next.classList.contains('knowledge-mermaid')) {
              next.remove()
            }
            pre.removeAttribute('hidden')
          }
        }
      } catch {
        // Keep code blocks intact if dynamic import fails
      }
    }

    enhance()

    return () => {
      cancelled = true
    }
  }, [hasMermaid, theme])

  return (
    <div ref={containerRef} className="min-w-0">
      {children}
    </div>
  )
}
