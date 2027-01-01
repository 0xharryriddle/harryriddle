import fs from 'node:fs'
import path from 'node:path'
import { ArrowLeft, Play } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { FigureGallery, type FigureGalleryItem } from '@/components/knowledge/figure-gallery'
import { getKnowledgeIndex } from '@/lib/knowledge'
import { KNOWLEDGE_TRACKS, type KnowledgeNoteMeta } from '@/lib/knowledge-types'

export const metadata: Metadata = {
  title: 'Vector Schematics Gallery',
  description:
    'Deterministic worked-theory SVG figures paired with Knowledge Vault monographs and interactive offline simulations.',
  openGraph: {
    title: 'Vector Schematics Gallery — Knowledge Vault',
    description:
      'Deterministic worked-theory SVG figures with zoom lightbox, companion notes, and simulation links.',
    url: '/knowledge/figures',
  },
}

interface CanonicalFigureSpec {
  file: string
  number: string
  title: string
  simId: string | null
  noteCodes: string[]
  fallbackTrack: string
}

const CANONICAL_FIGURES: CanonicalFigureSpec[] = [
  {
    file: '01_layer0_calculus_logsumexp.svg',
    number: '01',
    title: 'Layer 0: Taylor, Riemann & Log-Sum-Exp',
    simId: 'taylor-riemann',
    noteCodes: ['200'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '02_bayes_base_rate_precision.svg',
    number: '02',
    title: 'Bayes Base-Rate Precision Collapse',
    simId: 'fwer-bayes',
    noteCodes: ['107', '116'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '03_compounding_and_return_asymmetry.svg',
    number: '03',
    title: 'Compounding & Volatility Drag',
    simId: 'ledger-finance',
    noteCodes: ['111', '119'],
    fallbackTrack: 'Fintech',
  },
  {
    file: '04_orderbook_imbalance_microprice.svg',
    number: '04',
    title: 'Order Book Imbalance & Weighted Midpoint',
    simId: 'orderbook-amm',
    noteCodes: ['118', '172'],
    fallbackTrack: 'HFT & Exchange',
  },
  {
    file: '05_bond_duration_convexity.svg',
    number: '05',
    title: 'Bond Price-Yield, Duration & Convexity',
    simId: 'ledger-finance',
    noteCodes: ['164'],
    fallbackTrack: 'Fintech',
  },
  {
    file: '06_options_payoff_and_bsm_value.svg',
    number: '06',
    title: 'Call Option Payoff, BSM & Delta',
    simId: 'ledger-finance',
    noteCodes: ['165', '213'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '07_amm_constant_product_slippage.svg',
    number: '07',
    title: 'DeFi AMM x·y=k & Trade Slippage',
    simId: 'orderbook-amm',
    noteCodes: ['171'],
    fallbackTrack: 'Fintech',
  },
  {
    file: '08_linalg_svd_lauchli_conditioning.svg',
    number: '08',
    title: 'SVD Ellipsoid & Läuchli QR (float64)',
    simId: 'matrix-svd',
    noteCodes: ['202'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '09_markov_fwer_multiple_testing.svg',
    number: '09',
    title: "Gambler's Ruin & Multiple Testing FWER",
    simId: 'markov-gambler',
    noteCodes: ['203', '204'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '10_infotheory_entropy_kl_js.svg',
    number: '10',
    title: 'Binary Entropy, KL Asymmetry & JS',
    simId: 'logsumexp-kl',
    noteCodes: ['205'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '11_optimizers_adamw_vs_gd_bowl.svg',
    number: '11',
    title: 'GD vs Momentum vs Adam on Quadratic Bowl',
    simId: 'optimizer-bowl',
    noteCodes: ['206'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '12_sde_ou_kalman_tracking.svg',
    number: '12',
    title: 'OU Process & 1D Kalman Filter (Joseph)',
    simId: 'sde-kalman',
    noteCodes: ['207', '208'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '13_hawkes_intensity_and_xgb_gain.svg',
    number: '13',
    title: 'Hawkes Event Clustering & Branching Ratio',
    simId: 'hawkes-intensity',
    noteCodes: ['212'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '14_ppo_clip_and_dpo_loss.svg',
    number: '14',
    title: 'PPO Clipped Surrogate & DPO Loss',
    simId: 'rl-ppo-dpo',
    noteCodes: ['214'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '15_distributed_clocks_truetime_wait.svg',
    number: '15',
    title: 'Quartz Drift & TrueTime Commit Wait (2ε)',
    simId: 'hlc-truetime',
    noteCodes: ['221'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '16_lsm_bloom_and_tail_fanout.svg',
    number: '16',
    title: 'Bloom Filter FP & Tail Fan-Out',
    simId: 'tail-hedging',
    noteCodes: ['224', '227'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '17_olap_io_and_vector_ram_footprint.svg',
    number: '17',
    title: 'OLAP I/O Cut (266.67×) & Vector RAM (98.07×)',
    simId: 'olap-columnar',
    noteCodes: ['228', '229'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '18_gpu_roofline_and_kv_memory.svg',
    number: '18',
    title: 'H100-Class Roofline & KV-Cache Scaling',
    simId: 'gpu-roofline',
    noteCodes: ['231'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '19_speculative_speedup_and_nvfp4_grid.svg',
    number: '19',
    title: 'Speculative Decoding & FP4 E2M1 Grid',
    simId: 'spec-quant-nvfp4',
    noteCodes: ['234', '237'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '20_pretraining_zero_and_pipeline_bubbles.svg',
    number: '20',
    title: '70B ZeRO Static VRAM & Pipeline Bubbles',
    simId: 'pipeline-bubble',
    noteCodes: ['238'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '21_post_transformer_hybrid_scaling.svg',
    number: '21',
    title: 'GQA vs Mamba-2 vs Hybrid 1:7 State',
    simId: 'ssm-hybrid-mem',
    noteCodes: ['239'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '22_usl_queueing_and_agent_passk.svg',
    number: '22',
    title: 'USL Scaling, M/G/1 Knee & Agent pass^k',
    simId: 'usl-queueing',
    noteCodes: ['242', '243'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '23_rl_deadly_triad_and_sac_entropy.svg',
    number: '23',
    title: 'TD Max-Bias, SAC Entropy & World-Model Horizon',
    simId: 'rl-td-sac-world',
    noteCodes: ['261'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '24_rl_env_curriculum_and_verifiers.svg',
    number: '24',
    title: 'GRPO Group Contrast, Verifier Drift & Sandbox Pool',
    simId: 'rl-env-verifier-curriculum',
    noteCodes: ['263', '264'],
    fallbackTrack: 'Distributed & AI',
  },
  {
    file: '25_quant_vol_surface_and_gamma_pnl.svg',
    number: '25',
    title: 'SVI Implied Vol Smile, Breeden–Litzenberger & Gamma PnL',
    simId: 'quant-vol-surface-hedging',
    noteCodes: ['273'],
    fallbackTrack: 'Math & Quant',
  },
  {
    file: '26_quant_factor_ir_and_dsr_pbo.svg',
    number: '26',
    title: 'Grinold–Kahn IR, Deflated Sharpe (DSR) & Kelly Drag',
    simId: 'quant-factor-dsr-kelly',
    noteCodes: ['271', '272', '274'],
    fallbackTrack: 'Math & Quant',
  },
]

function humanizeFilename(file: string): string {
  return file
    .replace(/\.svg$/i, '')
    .replace(/^\d+_/, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function buildFigureItems(): FigureGalleryItem[] {
  const index = getKnowledgeIndex()
  const trackLabelMap = new Map(KNOWLEDGE_TRACKS.map((track) => [track.id, track.label]))

  const notesByFigure = new Map<string, KnowledgeNoteMeta[]>()
  const notesByCode = new Map<string, KnowledgeNoteMeta[]>()

  for (const note of index.notes) {
    for (const fig of note.figures) {
      const bucket = notesByFigure.get(fig)
      if (bucket) bucket.push(note)
      else notesByFigure.set(fig, [note])
    }
    if (note.code) {
      const bucket = notesByCode.get(note.code)
      if (bucket) bucket.push(note)
      else notesByCode.set(note.code, [note])
    }
  }

  let diskFiles: string[] = []
  try {
    const dir = path.join(process.cwd(), 'public', 'knowledge-figures')
    diskFiles = fs
      .readdirSync(dir)
      .filter((entry) => entry.toLowerCase().endsWith('.svg'))
      .sort()
  } catch {
    diskFiles = []
  }

  const canonicalByFile = new Map(CANONICAL_FIGURES.map((spec) => [spec.file, spec]))
  const orderedFiles = [
    ...CANONICAL_FIGURES.map((spec) => spec.file).filter(
      (file) => diskFiles.length === 0 || diskFiles.includes(file),
    ),
    ...diskFiles.filter((file) => !canonicalByFile.has(file)),
  ]

  return orderedFiles.map((file, idx) => {
    const spec = canonicalByFile.get(file)
    const matchedByRef = notesByFigure.get(file) ?? []
    const matchedByCode = (spec?.noteCodes ?? []).flatMap((code) => notesByCode.get(code) ?? [])

    const seenSlugs = new Set<string>()
    const combinedNotes: KnowledgeNoteMeta[] = []
    for (const candidate of [...matchedByRef, ...matchedByCode]) {
      if (!seenSlugs.has(candidate.slug)) {
        seenSlugs.add(candidate.slug)
        combinedNotes.push(candidate)
      }
    }

    const simFromSpec = spec?.simId ?? null
    const simFromNotes = combinedNotes.find((note) => note.simIds.length > 0)?.simIds[0] ?? null
    const primaryTrack = combinedNotes[0] ? trackLabelMap.get(combinedNotes[0].track) : undefined

    const noteCodes =
      spec?.noteCodes && spec.noteCodes.length > 0
        ? spec.noteCodes
        : combinedNotes
            .map((note) => note.code)
            .filter(Boolean)
            .slice(0, 3)

    const prefixMatch = file.match(/^(\d+)_/)
    const number = spec?.number ?? prefixMatch?.[1] ?? String(idx + 1).padStart(2, '0')

    return {
      file,
      number,
      title: spec?.title ?? humanizeFilename(file),
      simId: simFromSpec ?? simFromNotes,
      noteCodes,
      companionNotes: combinedNotes.map((note) => ({
        slug: note.slug,
        code: note.code,
        title: note.title,
      })),
      trackLabel: primaryTrack ?? spec?.fallbackTrack ?? 'Knowledge Vault',
    }
  })
}

export default function KnowledgeFiguresPage() {
  const items = buildFigureItems()

  return (
    <div className="mx-auto w-full max-w-[1320px] px-5 pb-20 pt-10 sm:px-6 lg:px-10 lg:pt-12">
      <header className="mb-8 border-b border-[var(--hairline-strong)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/knowledge"
            className="press-target inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Knowledge Vault</span>
          </Link>

          <Link
            href="/knowledge/lab"
            className="press-target inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--accent-cobalt)] hover:border-[var(--accent-cobalt)]"
          >
            <Play className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Interactive Visual Lab</span>
          </Link>
        </div>

        <p className="mt-5 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
          {items.length} deterministic SVG plates · Synthetic worked-theory
        </p>
        <h1 className="mt-2 font-serif text-[2.1rem] font-medium leading-[1.1] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[2.75rem]">
          Vector Schematics Gallery
        </h1>
        <p className="mt-2.5 max-w-[66ch] text-sm leading-7 text-[var(--ink-secondary)] sm:text-[0.98rem]">
          Print-grade vector plates generated deterministically for the Knowledge Vault — click any
          plate to open the zoom lightbox or jump directly into its paired simulation and monograph
        </p>
      </header>

      <FigureGallery items={items} />
    </div>
  )
}
