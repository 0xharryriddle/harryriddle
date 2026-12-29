export interface OpenSourceWork {
  name: string
  repo: string
  fallbackStars: number
  description: string
  stack: string
  href: string
}

export const openSourceWork: OpenSourceWork[] = [
  {
    name: 'hermes-pmxt',
    repo: '0xharryriddle/hermes-pmxt',
    fallbackStars: 27,
    description:
      'Read-only prediction-market SDK, PyPI v0.4.0 package, and 7-tool Hermes Agent plugin powered by PMXT 2.54.x.',
    stack: 'Python',
    href: 'https://github.com/0xharryriddle/hermes-pmxt',
  },
  {
    name: 'appimagectl',
    repo: '0xharryriddle/appimagectl',
    fallbackStars: 3,
    description:
      'Manifest-tracked Linux AppImage installer and cleaner with JSON CLI, trash recovery, and GTK4/libadwaita GUI.',
    stack: 'Python · GTK4',
    href: 'https://github.com/0xharryriddle/appimagectl',
  },
  {
    name: 'VietQuant',
    repo: '0xharryriddle/VietQuant',
    fallbackStars: 0,
    description:
      'Zero-dependency quantitative research-to-fund kit with point-in-time universe, dated venue rules, MCP server, and 15-trap Trap Bench.',
    stack: 'Python · Rust',
    href: 'https://github.com/0xharryriddle/VietQuant',
  },
  {
    name: 'LatticeBridge',
    repo: '0xharryriddle/lattice-bridge',
    fallbackStars: 0,
    description:
      'Two-layer GKR over Mersenne-61 (FRI Q=147) and Module-SIS lattice folding with 3-of-5 ML-DSA-65 envelopes.',
    stack: 'Rust · Sol',
    href: 'https://github.com/0xharryriddle/lattice-bridge',
  },
]
