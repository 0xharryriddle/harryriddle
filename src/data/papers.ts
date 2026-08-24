/**
 * Academic publications and preprints.
 *
 * Add your papers here to display them on the /research page.
 * Each entry can include links to the paper, code, and project page.
 */
export interface Paper {
  title: string
  authors: string[]
  venue: string
  year: number
  url?: string
  codeUrl?: string
  projectUrl?: string
  preprintUrl?: string
  tags: string[]
  description?: string
  award?: string
}

export type ResearchInterest = {
  area: string
  description: string
}

export const researchInterests: ResearchInterest[] = [
  {
    area: 'Blockchain Interoperability',
    description:
      'I keep coming back to one practical question: what does one chain need to verify before it can accept a claim from another? Light clients and bridge trust assumptions are where I am working through that question',
  },
  {
    area: 'Zero-Knowledge Proofs',
    description:
      'This is earlier work for me. I am learning how a claim becomes a circuit, which constraints make the proof meaningful, and what the verifier actually checks',
  },
  {
    area: 'Decentralized Systems',
    description:
      'I am interested in the unglamorous mechanics: how peers find each other, how a node catches up after falling behind, and which failures a protocol handles instead of assuming away',
  },
]

export const papers: Paper[] = [
  // Add your publications here:
  // {
  //   title: "Your Paper Title",
  //   authors: ["First Author", "Nguyen Thai Cong", "Last Author"],
  //   venue: "Conference/Journal Name",
  //   year: 2025,
  //   url: "https://arxiv.org/abs/...",
  //   codeUrl: "https://github.com/...",
  //   projectUrl: "https://...",
  //   tags: ["Blockchain", "Light Client"],
  //   description: "Brief description of the paper contribution.",
  // },
]
