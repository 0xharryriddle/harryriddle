/**
 * Education entries shown on the /research page and homepage Research view.
 *
 * Add new entries here to scale the education timeline.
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
    institution: 'University of Information Technology (UIT)',
    startDate: '2021-08-01',
    endDate: '2025-11-30',
    description:
      'At UIT, I studied software engineering and used my thesis to investigate browser-side light clients for Substrate chains. That work pulled me from application code into networking, finality, chain specifications, and cross-chain verification.',
    url: 'https://www.uit.edu.vn/',
    logo: '/Logo_UIT_updated.ico',
  },
]
