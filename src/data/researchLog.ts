export interface ResearchLogEntry {
  date: string
  title: string
  detail: string
  href?: string
}

export const researchLog: ResearchLogEntry[] = [
  {
    date: '2026-12-12',
    title: 'SAGE v2 consensus trace & manuscript',
    detail:
      'Completed bounded TLA+/TLC trace validation, formal n-f CutCert boundary proofs, and canonical Elsevier Blockchain: Research and Applications manuscript artifact.',
    href: 'https://github.com/0xharryriddle/sage',
  },
  {
    date: '2026-12-11',
    title: 'VietQuant v0.4.0 & Trap Bench',
    detail:
      'Shipped 15-trap point-in-time backtest verification harness across US, CME, FX, perpetuals, and dated HOSE/HNX rules.',
    href: 'https://github.com/0xharryriddle/VietQuant',
  },
  {
    date: '2026-12-10',
    title: 'LatticeBridge artifact v1.0.0',
    detail:
      'Archived GKR Mersenne-61 and Module-SIS lattice-folding prover benchmarks with SHA-256 checksums and Foundry gateway tests.',
    href: 'https://github.com/0xharryriddle/lattice-bridge',
  },
  {
    date: '2026-12-09',
    title: 'Tread-Quant GRPO open release',
    detail:
      'Published 12-step online GRPO run on openai/gpt-oss-20b (22.2% vs 14.4% raw on 90 unseen traps), dataset, and oracle.',
    href: 'https://0xharryriddle-tread-quant-ft-gpt-oss.static.hf.space/writeup.html',
  },
  {
    date: '2026-11-21',
    title: 'Santa 2026 accepted #47 (126,867)',
    detail:
      'Reduced straight-line arithmetic instruction count across 1,000 puzzles from 1,490,379 baseline to 126,867 (ref 59050911).',
    href: 'https://www.kaggle.com/competitions/santa-2026',
  },
]
