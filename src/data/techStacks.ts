export interface TechStackCategory {
  category: string
  items: string[]
}

export const techStack: TechStackCategory[] = [
  {
    category: 'Languages',
    items: ['Rust', 'Python', 'TypeScript', 'Go', 'Solidity', 'C#'],
  },
  {
    category: 'AI & Post-Training',
    items: ['GRPO / SFT', 'Qwen3 & gpt-oss', 'MCP & Hermes Plugins', 'Executable Oracles', 'Modal'],
  },
  {
    category: 'Quant & Data',
    items: [
      'Point-in-Time Backtesting',
      'Hyperliquid',
      'PMXT',
      'DuckDB',
      'Polars',
      'Exact Decimal',
    ],
  },
  {
    category: 'Formal & Cryptography',
    items: ['TLA+', 'GKR & FRI', 'Lattice Folding', 'RISC Zero & SP1', 'Foundry', 'Smoldot'],
  },
  {
    category: 'Systems & Backend',
    items: ['Axum', 'FastAPI', 'ASP.NET Core', 'PostgreSQL (RLS)', 'SQLite', 'Redis'],
  },
  {
    category: 'Frontend & Desktop',
    items: ['Next.js', 'React', 'Svelte', 'Electron', 'GTK4 / libadwaita', 'Tailwind CSS'],
  },
]
