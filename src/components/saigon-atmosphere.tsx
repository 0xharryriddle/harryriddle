'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'

export function SaigonAtmosphere() {
  const pathname = usePathname()

  const isHome = pathname === '/'
  const isAcademic = pathname.startsWith('/academic') || pathname.startsWith('/research')

  const skylineOpacity = isHome
    ? 'opacity-[0.13] dark:opacity-[0.17]'
    : isAcademic
      ? 'opacity-[0.035] dark:opacity-[0.07]'
      : 'opacity-[0.085] dark:opacity-[0.115]'

  const skylineHeight = isAcademic
    ? 'h-[22vh] sm:h-auto sm:max-h-[34vh]'
    : 'h-[28vh] sm:h-auto sm:max-h-[46vh]'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
    >
      {/* Subtle dusk / cotton-paper ambient zenith & horizon wash */}
      <div
        className={`saigon-ambient-glow absolute inset-0 ${isAcademic ? 'opacity-50 dark:opacity-100' : ''}`}
      />

      {/* Feathered full-bleed Ho Chi Minh City copperplate skyline horizon */}
      <div
        className={`saigon-horizon-mask absolute inset-x-0 bottom-0 mx-auto w-full max-w-[1920px] transition-opacity duration-500 ${skylineOpacity}`}
      >
        <Image
          src="/art/saigon-skyline-cream.webp"
          alt=""
          width={2100}
          height={684}
          priority
          unoptimized
          className={`hidden w-full object-cover object-[58%_bottom] sm:object-contain sm:object-bottom dark:block ${skylineHeight}`}
        />
        <Image
          src="/art/saigon-skyline-ink.webp"
          alt=""
          width={2100}
          height={684}
          priority
          unoptimized
          className={`block w-full object-cover object-[58%_bottom] sm:object-contain sm:object-bottom dark:hidden ${skylineHeight}`}
        />
      </div>
    </div>
  )
}
