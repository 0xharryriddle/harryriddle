'use client'

import { usePathname } from 'next/navigation'
import Footer from '@/components/footer'
import { Navbar } from '@/components/navbar'
import { SaigonAtmosphere } from '@/components/saigon-atmosphere'

const FULL_CANVAS_ROUTES = new Set([
  '/',
  '/systems',
  '/academic',
  '/garden',
  '/story',
  '/research',
  '/knowledge/lab',
])

export function SiteChromeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isCanvasRoute = FULL_CANVAS_ROUTES.has(pathname)

  if (isCanvasRoute) {
    return <>{children}</>
  }

  return (
    <>
      <SaigonAtmosphere />
      <Navbar />
      <main className="relative z-10 flex-1 overflow-x-clip">{children}</main>
      <Footer />
    </>
  )
}
