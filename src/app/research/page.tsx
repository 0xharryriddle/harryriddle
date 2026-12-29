import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = {
  title: 'Academic & Research',
  description:
    'Nguyen Thai Cong — Research in agentic AI, quantitative systems, and formal protocol verification.',
}

export default function ResearchPage() {
  redirect('/academic')
}
