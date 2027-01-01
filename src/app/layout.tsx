import './globals.css'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, Newsreader, Space_Grotesk } from 'next/font/google'
import { getAllBlogPosts } from '@/app/blog/utils'
import { CommandPalette, type PalettePostItem } from '@/components/command-palette'
import { SiteChromeShell } from '@/components/site-chrome-shell'
import { ThemeProvider } from '@/components/theme-provider'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-display',
  display: 'swap',
})

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: 'variable',
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-serif',
  display: 'swap',
  adjustFontFallback: false,
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
})

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://0xharryriddle.dev'

const themeInitScript =
  "(function(){try{var l=localStorage.getItem('ntc-lighting');var t=localStorage.getItem('ntc-theme');var lighting=(l==='morning'||l==='golden'||l==='night')?l:(t==='dark'?'night':'morning');var theme=lighting==='night'?'dark':'light';document.documentElement.setAttribute('data-lighting',lighting);document.documentElement.setAttribute('data-theme',theme);document.documentElement.style.colorScheme=theme;}catch(e){}})();"

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Nguyen Thai Cong | AI Agents, Quant & Verifiable Systems',
    template: '%s | Nguyen Thai Cong',
  },
  description:
    'Builder and independent researcher in Ho Chi Minh City working on verifiable quantitative trading systems, agentic AI infrastructure, and certified protocol boundaries.',
  openGraph: {
    title: 'Nguyen Thai Cong (0xharryriddle)',
    description:
      'Verifiable AI agents, quantitative trading systems, and formal protocol engineering.',
    url: baseUrl,
    siteName: 'Nguyen Thai Cong',
    locale: 'en_US',
    type: 'website',
    images: [{ url: `${baseUrl}/og?title=${encodeURIComponent('Nguyen Thai Cong')}` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nguyen Thai Cong (0xharryriddle)',
    description:
      'Verifiable AI agents, quantitative trading systems, and formal protocol engineering.',
    creator: '@0xHarryNguyenVN',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const posts = await getAllBlogPosts().catch(() => [])
  const palettePosts: PalettePostItem[] = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
  }))

  return (
    <html
      lang="en"
      data-theme="light"
      data-lighting="morning"
      suppressHydrationWarning
      className={`${newsreader.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable} ${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static inline theme initializer prevents lighting/theme flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="relative flex min-h-svh flex-col antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ThemeProvider>
          <CommandPalette posts={palettePosts} />
          <SiteChromeShell>{children}</SiteChromeShell>
        </ThemeProvider>
      </body>
    </html>
  )
}
