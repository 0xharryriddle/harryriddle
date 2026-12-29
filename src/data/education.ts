/**
 * Education entries shown on the /academic and /experience views.
 */
export interface Education {
  id: number
  degree: string
  institution: string
  startDate: string
  endDate: string | null
  description: string
  url: string
  logo?: string
}

export const education: Education[] = [
  {
    id: 1,
    degree: 'B.S. in Software Engineering',
    institution: 'University of Information Technology (UIT), VNU-HCM',
    startDate: '2021-08-01',
    endDate: '2025-11-30',
    description:
      'At UIT, I studied software engineering and completed my thesis on browser-side light clients for Substrate chains, moving from application UI work into P2P networking, finality, chain specifications, and cross-chain verification.',
    url: 'https://www.uit.edu.vn/',
    logo: '/Logo_UIT_updated.svg',
  },
]
