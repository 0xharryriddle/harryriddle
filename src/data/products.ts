export type ProductKind = 'SYS' | 'OSS' | 'RES'

export interface ProductMetric {
  label: string
  value: string
}

export interface ProductEntry {
  slug: string
  index: string
  code: string
  kind: ProductKind
  name: string
  tagline: string
  summary: string
  status: string
  year: string
  stack: string[]
  featured?: boolean
  metrics: ProductMetric[]
  verificationNote: string
  displayHost: string
  href: string
  secondaryHref?: string
  secondaryLabel?: string
  artwork?: string
  screenshot?: string
  figure?: string
}

export const products: ProductEntry[] = [
  {
    slug: 'vietquant',
    index: '01',
    code: 'SYS-01',
    kind: 'SYS',
    name: 'VietQuant',
    tagline: 'Quantitative research and trading infrastructure where every number is verifiable',
    summary:
      'Zero-dependency Python 3.11+ research-to-fund platform covering US equities/ETFs, CME futures, G10 FX, crypto perpetuals, and dated Vietnam venue rules (HOSE, HNX, UPCoM, VN30F). Ships a point-in-time universe, deflated Sharpe & PBO trial accounting, one-shot sealed lockbox, simulated multi-strategy hedge-fund layer, LLM training-data generators, CLI/API/R package, and an MCP server.',
    status: 'v0.4.0 · Pre-alpha',
    year: '2026',
    stack: ['Python 3.11+', 'MCP', 'R', 'Rust'],
    featured: true,
    metrics: [
      { label: 'Trap Bench', value: '15 traps' },
      { label: 'Core deps', value: '0 (stdlib)' },
      { label: 'Release', value: 'v0.4.0' },
    ],
    verificationNote:
      'Trap Bench tests 15 leakage and execution traps against independent oracles; Alpha158/360 checked against Qlib and fills against hftbacktest. The hedge-fund layer runs simulations on synthetic or user-supplied data, not a live track record.',
    displayHost: 'github.com/0xharryriddle/VietQuant',
    href: 'https://github.com/0xharryriddle/VietQuant',
    secondaryHref: 'https://0xharryriddle.github.io/VietQuant/',
    secondaryLabel: 'Docs',
    artwork: '/art/plate-vietquant.webp',
  },
  {
    slug: 'lattice-bridge',
    index: '02',
    code: 'SYS-02',
    kind: 'SYS',
    name: 'LatticeBridge',
    tagline: 'Two-layer post-quantum GKR and lattice-folding bridge architecture for EVM chains',
    summary:
      'Research prototype accompanying the FGCS manuscript: Layer-1 GKR sumcheck prover over Mersenne-61 (LB-TGK-2 and near-P128 LB-RSG-1 with Reed-Solomon rate 1/16, DEEP, and batched binary FRI Q=147), Layer-2 Module-SIS lattice folding over a negacyclic ring (LB-FLD-2), fail-closed replay-nonce admission, 3-of-5 ML-DSA-65 committee bundles, Solidity/Foundry gateway tests, and 4 cargo-fuzz decoder targets.',
    status: 'FGCS Manuscript · Artifact v1.0.0',
    year: '2026',
    stack: ['Rust', 'Solidity', 'Foundry', 'ML-DSA-65', 'cargo-fuzz'],
    featured: true,
    metrics: [
      { label: 'Layer 1', value: 'GKR · M61 / FRI' },
      { label: 'Admission', value: '3/5 ML-DSA-65' },
      { label: 'Fuzzing', value: '0 crashes / 4 targets' },
    ],
    verificationNote:
      'Research prototype and reproducibility artifact (not a production or value-bearing bridge; no end-to-end 128-bit PQ claim). Includes SHA256SUMS benchmark archives, 4/4 tamper rejections, and 25.5 CPU-hours/target fuzzing with 0 crashes.',
    displayHost: 'github.com/0xharryriddle/lattice-bridge',
    href: 'https://github.com/0xharryriddle/lattice-bridge',
    artwork: '/art/plate-latticebridge.webp',
    figure: '/figures/lattice-bridge.svg',
  },
  {
    slug: 'hermes-pmxt',
    index: '03',
    code: 'OSS-01',
    kind: 'OSS',
    name: 'hermes-pmxt',
    tagline: 'Read-only prediction-market research SDK, Hermes Agent plugin, and bundled skill',
    summary:
      'Prediction-market research integration for Hermes Agent powered by PMXT 2.54.x. Exposes 7 strictly read-only plugin tools (runtime status, exchanges, search, events, series, order books, and matched market clusters) plus the hermes-pmxt:pmxt skill without order execution or wallet access.',
    status: 'v0.4.0 · PyPI published',
    year: '2026',
    stack: ['Python', 'PMXT 2.54.x', 'Hermes Plugin'],
    featured: true,
    metrics: [
      { label: 'GitHub stars', value: '★27' },
      { label: 'PyPI release', value: 'v0.4.0' },
      { label: 'Plugin tools', value: '7 read-only' },
    ],
    verificationNote:
      'Live on PyPI (pip install hermes-pmxt). Native Hermes plugin exposes only read-only research tools and never submits orders, cancels orders, or touches wallets.',
    displayHost: 'github.com/0xharryriddle/hermes-pmxt',
    href: 'https://github.com/0xharryriddle/hermes-pmxt',
    secondaryHref: 'https://pypi.org/project/hermes-pmxt/',
    secondaryLabel: 'PyPI',
    artwork: '/art/plate-hermes.webp',
  },
  {
    slug: 'appimagectl',
    index: '04',
    code: 'OSS-02',
    kind: 'OSS',
    name: 'appimagectl',
    tagline: 'Provably safe Linux AppImage installer, verifier, cleaner, and GTK4 manager',
    summary:
      'CLI core with --json output and --dry-run everywhere, paired with a thin GTK4/libadwaita GUI sharing the same verification path. Validates ELF + AI\\x02 magic, extracts only .desktop entries and hicolor icons, SHA-256 tracks owned files so uninstall only removes what it created, and routes deleted binaries/data through managed trash.',
    status: 'v0.2.2 · MIT',
    year: '2026',
    stack: ['Python 3.11+', 'GTK4', 'libadwaita', 'XDG'],
    featured: true,
    metrics: [
      { label: 'GitHub stars', value: '★3' },
      { label: 'Release', value: 'v0.2.2' },
      { label: 'Safety', value: 'SHA-256 manifest' },
    ],
    verificationNote:
      'GTK4/libadwaita GUI reports exact CLI core evidence; uninstall and clean move files to managed trash (trash empty --yes is the only permanent delete).',
    displayHost: 'github.com/0xharryriddle/appimagectl',
    href: 'https://github.com/0xharryriddle/appimagectl',
    artwork: '/art/plate-appimagectl.webp',
    screenshot: '/screenshots/appimagectl-main.png',
  },
  {
    slug: 'tread-quant',
    index: '05',
    code: 'RES-01',
    kind: 'RES',
    name: 'Tread-Quant',
    tagline: 'Post-training local coding agents for leakage-free quantitative backtesting',
    summary:
      'White Circle Halo Competition entry post-training openai/gpt-oss-20b and Qwen3-4B-Instruct-2507 to write backtesting scripts that obey decision-time data visibility, transaction costs, and sealed holdouts—graded by an executable counterfactual leakage oracle and replayable tread-check paired witness.',
    status: 'Open release · 2026',
    year: '2026',
    stack: ['Python', 'GRPO', 'gpt-oss-20b', 'Qwen3-4B', 'Modal'],
    featured: true,
    metrics: [
      { label: 'Unseen traps', value: '22.2% (60/270)' },
      { label: 'Raw baseline', value: '14.4%' },
      { label: 'General checks', value: '0 critical / 192' },
    ],
    verificationNote:
      '12 steps of online GRPO on gpt-oss-20b reached 22.2% vs 14.4% raw across 90 unopened traps × 3 seeds (+7.8 pp vs raw, +10.7 pp vs BF16, 0 critical errors on 192 general checks). Tests research correctness, not live alpha.',
    displayHost: 'huggingface.co/datasets/0xharryriddle/tread-quant-data',
    href: 'https://0xharryriddle-tread-quant-ft-gpt-oss.static.hf.space/writeup.html',
    secondaryHref: 'https://huggingface.co/datasets/0xharryriddle/tread-quant-data',
    secondaryLabel: 'HF Dataset',
    artwork: '/art/plate-treadquant.webp',
    figure: '/figures/tread-quant.svg',
  },
  {
    slug: 'sage',
    index: '06',
    code: 'RES-02',
    kind: 'RES',
    name: 'SAGE',
    tagline: 'Shadow-Anchored Graceful Evolution for certified cross-engine consensus migration',
    summary:
      'Conditional protocol design and Rust/TLA+ artifact for migrating deterministic-finality consensus engines over one fixed validator committee and monolithic state: single-finalizer shadow execution, durable readiness locking, n-f CutCert and ManifestCert/FenceCert boundaries, certification pause before target activation, and two-tier provisional finality until SealCert.',
    status: 'Manuscript (Elsevier BRA) · Artifact',
    year: '2026',
    stack: ['Rust', 'TLA+', 'TLC', 'BFT'],
    featured: true,
    metrics: [
      { label: 'Quorum bound', value: 'q = n-f (q1 > 2f)' },
      { label: 'Formal model', value: 'Bounded TLA+/TLC' },
      { label: 'Venue', value: 'Elsevier BRA' },
    ],
    verificationNote:
      'Conditional protocol design and research artifact, not a production-qualified migration runtime. Bounded TLA+/TLC models check finite configurations and loopback TCP controls cover a partial PoA-to-HotStuff path.',
    displayHost: 'github.com/0xharryriddle/sage',
    href: 'https://github.com/0xharryriddle/sage',
    artwork: '/art/plate-sage.webp',
    figure: '/figures/sage-boundary.svg',
  },
]
