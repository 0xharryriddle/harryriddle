export type PaperCategory = 'ai-quant' | 'systems'

export interface Paper {
  id: string
  title: string
  authors: string[]
  venue: string
  status: string
  year: number
  category: PaperCategory
  selected: boolean
  firstAuthor: boolean
  figure: string
  url?: string
  codeUrl?: string
  datasetUrl?: string
  projectUrl?: string
  preprintUrl?: string
  tags: string[]
  description: string
  abstract: string
  bibtex: string
  award?: string
}

export interface ResearchInterest {
  area: string
  description: string
}

export const researchInterests: ResearchInterest[] = [
  {
    area: 'Verifiable Quantitative & Agentic AI',
    description:
      'Post-training reasoning and coding agents against executable counterfactual oracles so backtests and tool outputs cannot pass on hidden look-ahead leakage or unpriced friction.',
  },
  {
    area: 'Certified Consensus & Bridge Boundaries',
    description:
      'Quorum-intersection boundaries, durable attestation locks, and bounded formal models that prevent split finality during engine transitions.',
  },
  {
    area: 'Post-Quantum & Light-Client Verification',
    description:
      'Two-layer GKR and lattice-folding provers alongside browser-embedded Substrate light clients to minimize trust in centralized relays and RPC providers.',
  },
]

export const papers: Paper[] = [
  {
    id: 'sage-2026',
    title:
      'SAGE: A Certified Cross-Engine Boundary for Fixed-Committee Consensus Migration in Permissioned Blockchains',
    authors: ['Nguyen Thai Cong', 'Tuan-Dung Tran'],
    venue: 'Blockchain: Research and Applications (Elsevier)',
    status: 'Submitted manuscript · Artifact',
    year: 2026,
    category: 'systems',
    selected: true,
    firstAuthor: true,
    figure: '/figures/sage-boundary.svg',
    codeUrl: 'https://github.com/0xharryriddle/sage',
    tags: ['Consensus Migration', 'BFT', 'TLA+', 'Rust'],
    description:
      'Specifies a certified authority transfer between deterministic-finality engines on a fixed committee using shadow execution, a durable attestation lock, and an n-f boundary certificate.',
    abstract:
      'When a permissioned blockchain changes consensus engine, validators that switch at different heights can finalize incompatible histories. SAGE specifies a certified transfer of authority between deterministic-finality engines sharing one fixed committee and monolithic state. Source finalization continues during shadow execution, followed by a deliberate certification pause before target activation. Bounded TLA+ models check finite cases and partial PoA-to-HotStuff loopback controls verify conflict prevention at the n-f threshold.',
    bibtex: `@unpublished{cong2026sage,
  author = {Nguyen, Thai Cong and Tran, Tuan-Dung},
  title  = {SAGE: A Certified Cross-Engine Boundary for Fixed-Committee Consensus Migration in Permissioned Blockchains},
  year   = {2026},
  note   = {Submitted manuscript; code at https://github.com/0xharryriddle/sage}
}`,
  },
  {
    id: 'lattice-bridge-2026',
    title:
      'LatticeBridge: An Auditable Post-Quantum Lattice-Folding Architecture for Blockchain Bridges',
    authors: ['Tuan-Dung Tran', 'Nguyen Thai Cong'],
    venue: 'Future Generation Computer Systems',
    status: 'Under revision · Artifact v1.0.0',
    year: 2026,
    category: 'systems',
    selected: true,
    firstAuthor: false,
    figure: '/figures/lattice-bridge.svg',
    codeUrl: 'https://github.com/0xharryriddle/lattice-bridge',
    tags: ['Post-Quantum', 'GKR', 'Lattice Folding', 'Blockchain Bridge'],
    description:
      'Couples a Layer-1 GKR sumcheck prover over Mersenne-61 with a Layer-2 Module-SIS lattice-folding adapter and ML-DSA-65 committee admission envelopes.',
    abstract:
      'LatticeBridge investigates a two-layer proving architecture for EVM state-root light-client bridges. Layer 1 implements Goldwasser-Kalai-Rothblum (GKR) sumcheck proving over the Mersenne-61 prime field, while Layer 2 lifts accepted verifier instances into a negacyclic polynomial ring with Ajtai-commitment norm accounting. The artifact packages Rust prover crates, typed 3-of-5 ML-DSA-65 admission bundles, Foundry gateway tests, and checksum-archived benchmark evidence.',
    bibtex: `@software{tran2026latticebridge,
  author  = {Tran, Tuan-Dung and Nguyen, Thai Cong},
  title   = {LatticeBridge: An Auditable Post-Quantum Lattice-Folding Architecture for Blockchain Bridges},
  year    = {2026},
  version = {1.0.0},
  url     = {https://github.com/0xharryriddle/lattice-bridge}
}`,
  },
  {
    id: 'tread-quant-2026',
    title:
      'Tread-Quant: Post-Training Quant Research Agents with Executable Counterfactual Oracles',
    authors: ['Nguyen Thai Cong'],
    venue: 'White Circle Halo Competition',
    status: 'Open technical writeup & dataset',
    year: 2026,
    category: 'ai-quant',
    selected: true,
    firstAuthor: true,
    figure: '/figures/tread-quant.svg',
    url: 'https://0xharryriddle-tread-quant-ft-gpt-oss.static.hf.space/writeup.html',
    codeUrl: 'https://github.com/0xharryriddle/halo',
    datasetUrl: 'https://huggingface.co/datasets/0xharryriddle/tread-quant-data',
    projectUrl: 'https://huggingface.co/0xharryriddle/tread-quant-gpt-oss-20b-grpo-v2',
    tags: ['Post-Training', 'GRPO', 'Quantitative Finance', 'Agents'],
    description:
      'Applies 12 steps of online GRPO with a binary counterfactual leakage oracle on openai/gpt-oss-20b, raising unseen-trap pass rate from 14.4% raw to 22.2% while SFT collapsed out-of-distribution.',
    abstract:
      'Tread-Quant post-trains local coding models (openai/gpt-oss-20b and Qwen3-4B-Instruct-2507) to author backtesting scripts that obey point-in-time data visibility, transaction costs, and sealed holdout rules. While 2-epoch SFT on 744 verified traces dropped on unseen traps (10.4% to 3.3%) and hurt general tool use (-18.8 pp), 12 steps of pure online GRPO reached 22.2% (60/270) across 90 unseen traps x 3 seeds vs 14.4% raw and preserved general benchmark accuracy (+1.04 pp macro).',
    bibtex: `@misc{cong2026treadquant,
  author = {Nguyen, Thai Cong},
  title  = {Tread-Quant: Post-Training Quant Research Agents with Executable Counterfactual Oracles},
  year   = {2026},
  url    = {https://0xharryriddle-tread-quant-ft-gpt-oss.static.hf.space/writeup.html}
}`,
  },
]
