export interface CompetitiveWork {
  name: string
  year: number
  role: string
  result?: string
  metric?: string
  description: string
  href?: string
  figure?: string
}

export const competitiveWork: CompetitiveWork[] = [
  {
    name: 'Kaggle Santa 2026 — The Elf Calculator',
    year: 2026,
    role: 'Competitor · Program synthesis',
    result: '47 accepted · replay = publicScore',
    metric: '126,867 instructions',
    description:
      'Synthesized minimum-instruction straight-line arithmetic programs across 1,000 puzzles on a 48-register machine; compressed the 1,490,379 sample baseline to 135,760 on submission #2 and 126,867 accepted (ref 59050911).',
    href: 'https://www.kaggle.com/competitions/santa-2026',
    figure: '/figures/santa-2026.svg',
  },
  {
    name: 'White Circle Halo Competition',
    year: 2026,
    role: 'Team lead · Post-training (Tread-Quant)',
    result: '22.2% (60/270) on unopened split',
    metric: '+7.8 pp vs raw',
    description:
      'Post-trained openai/gpt-oss-20b and Qwen3-4B with 12-step online GRPO against an executable counterfactual backtest leakage oracle, outperforming SFT which collapsed out-of-distribution.',
    href: 'https://0xharryriddle-tread-quant-ft-gpt-oss.static.hf.space/writeup.html',
    figure: '/figures/tread-quant.svg',
  },
  {
    name: 'Viettel AI Task 2 — Biomedical Agent',
    year: 2026,
    role: 'Author · Clinical NLP pipeline',
    result: 'Best organizer-scored profile p4_full',
    metric: '42.2965 score',
    description:
      'Built a deterministic, zero-runtime-dependency Python stdlib pipeline for Vietnamese clinical concept extraction, assertion detection, ICD-10 linking, and RxNorm linking with byte-identical output.',
  },
]
