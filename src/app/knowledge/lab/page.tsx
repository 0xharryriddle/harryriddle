import type { Metadata } from 'next'
import { Suspense } from 'react'
import { VisualLabFrame } from '@/components/knowledge/visual-lab-frame'
import { getKnowledgeIndex } from '@/lib/knowledge'

const { totalSimulations } = getKnowledgeIndex()

export const metadata: Metadata = {
  title: 'Interactive Visual Lab',
  description:
    'Offline interactive simulations spanning distributed systems, GPU rooflines, matching engines, quant math, RL objectives, and fintech ledgers.',
  openGraph: {
    title: 'Interactive Visual Lab — Knowledge Vault',
    description: `${totalSimulations} offline synthetic worked-theory simulations paired with the Knowledge Vault monographs.`,
    url: '/knowledge/lab',
  },
}

function LabFallback() {
  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[var(--bg-canvas)]">
      <div className="flex h-12 shrink-0 items-center border-b border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 font-mono text-xs text-[var(--ink-muted)]">
        Loading Interactive Visual Lab
      </div>
      <div className="flex flex-1 items-center justify-center font-mono text-xs text-[var(--ink-muted)]">
        Initializing offline simulations
      </div>
    </div>
  )
}

export default function KnowledgeLabPage() {
  return (
    <Suspense fallback={<LabFallback />}>
      <VisualLabFrame />
    </Suspense>
  )
}
