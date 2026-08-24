export interface OpenSourceWork {
  name: string
  description: string
  stack: string
  href: string
}

export const openSourceWork: OpenSourceWork[] = [
  {
    name: 'Hermes PMXT',
    description: 'A prediction-market integration for Hermes Agent, built to bring market data into an agent tool workflow.',
    stack: 'Python · tooling',
    href: 'https://github.com/0xharryriddle/hermes-pmxt',
  },
  {
    name: 'Codex Field Kit',
    description: 'A collection of more than 130 specialized Codex subagents for recurring development, review, and maintenance jobs.',
    stack: 'Python · agent tooling',
    href: 'https://github.com/0xharryriddle/codex-field-kit',
  },
  {
    name: 'Coach Ticket Management Server',
    description: 'The Node.js backend for a coach-ticket management application, with PostgreSQL, Sequelize, Redis, API tests, and mutation testing.',
    stack: 'Node.js · PostgreSQL · Redis',
    href: 'https://github.com/0xharryriddle/CoachTicketManagementApp-Server',
  },
]
