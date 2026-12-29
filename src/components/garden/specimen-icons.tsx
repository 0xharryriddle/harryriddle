'use client'

import { useEffect, useRef } from 'react'
import type { SpecimenSpecies } from '@/garden'

/**
 * 15×15 crisp SVG species emblem mirroring the pixel-buffer garden.
 * Primary shape MUST be `:first-child` so `.garden-item-icon svg > :first-child`
 * snaps an exact `paint-order: stroke` ink outline on hover/pick.
 */
export function SpecimenIcon({ species, size = 15 }: { species: SpecimenSpecies; size?: number }) {
  switch (species) {
    case 'quant-bloom':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2.2" y="6" width="19.6" height="12" rx="1.6" fill="#4A906C" />
          <rect x="4" y="7.8" width="16" height="8.4" rx="0.8" fill="#D4E6D9" />
          <ellipse cx="12" cy="12" rx="3.2" ry="3.4" fill="#D4A63A" />
          <circle cx="6.2" cy="12" r="0.9" fill="#1E4A36" />
          <circle cx="17.8" cy="12" r="0.9" fill="#1E4A36" />
        </svg>
      )
    case 'tread-bot':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2" y="6" width="11.5" height="11" rx="1.6" fill="#0F1E1A" />
          <rect x="4" y="11" width="2.2" height="4" fill="#46C97E" />
          <rect x="7.4" y="8.5" width="2.2" height="6.5" fill="#EBB428" />
          <rect x="14.5" y="8.5" width="7.5" height="8.5" rx="2" fill="#EAEFE5" />
          <rect x="15.8" y="10.5" width="5" height="4" rx="1" fill="#102421" />
          <circle cx="17.3" cy="12.5" r="0.9" fill="#66E6D6" />
          <circle cx="19.5" cy="12.5" r="0.9" fill="#66E6D6" />
          <circle cx="18.2" cy="6.6" r="1.4" fill="#4A9C48" />
        </svg>
      )
    case 'coin-lotus':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="11.5" r="8.5" fill="#CC982A" />
          <circle cx="12" cy="11.5" r="6.2" fill="#E8C054" />
          <polygon points="12,6.8 16,11.5 12,16.2 8,11.5" fill="#173D70" />
          <path
            d="M4.5 17.5c2.2 2.2 4.8 2.2 7.5 2.2s5.3 0 7.5-2.2"
            stroke="#E6BCC0"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'bot-sprout':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="5" y="6.5" width="14" height="11.5" rx="2.8" fill="#B9C7BA" />
          <rect x="7" y="18" width="10" height="3" rx="1" fill="#B3522C" />
          <circle cx="12" cy="12.2" r="3.4" fill="#102421" />
          <circle cx="12" cy="12.2" r="1.8" fill="#46C97E" />
          <circle cx="11.2" cy="11.4" r="0.8" fill="#66E6D6" />
          <path
            d="M12 6.5V3.5M12 4.5c2.4-2.2 4.4-1.2 4.4-1.2M12 4.5c-2.4-2.2-4.4-1.2-4.4-1.2"
            stroke="#4A9C48"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'laurel-crown':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.2" fill="#D4A63A" />
          <polygon
            points="12,7.2 13.4,10.6 17,10.9 14.2,13.2 15.1,16.8 12,14.8 8.9,16.8 9.8,13.2 7,10.9 10.6,10.6"
            fill="#FFF0B5"
          />
        </svg>
      )
    case 'folio-bloom':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="15" rx="1.8" fill="#173D70" />
          <rect x="5" y="6.3" width="6.2" height="11.4" fill="#FAF7EF" />
          <rect x="12.8" y="6.3" width="6.2" height="11.4" fill="#EBE6DA" />
          <rect x="13.2" y="17.2" width="2.1" height="4.2" fill="#C44D29" />
        </svg>
      )
  }
}

/**
 * Quiet original emblem for /garden header: sprouting leaf-coin + sage ceramic bot.
 */
export function GardenBrandMark({ height = 18 }: { height?: number }) {
  const coinRef = useRef<SVGGElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let tilt = 0
    let timer: number | undefined
    const tick = () => {
      if (!document.hidden && coinRef.current) {
        tilt = tilt === 0 ? 16 : tilt === 16 ? -12 : 0
        coinRef.current.style.transform = `rotate(${tilt}deg)`
      }
      timer = window.setTimeout(tick, 3000 + Math.random() * 2400)
    }
    timer = window.setTimeout(tick, 1800)
    return () => {
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [])

  return (
    <svg
      width={Math.round(height * 2.25)}
      height={height}
      viewBox="0 0 54 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <g
        ref={coinRef}
        style={{
          transformBox: 'view-box',
          transformOrigin: '12px 13px',
          transition: 'transform 900ms cubic-bezier(0.34, 1.32, 0.64, 1)',
        }}
      >
        <path d="M4.5 18.5c0-6.2 4.5-10.8 11.2-11.2-.4 6.7-5 11.2-11.2 11.2Z" fill="#4A9C48" />
        <circle cx="16.5" cy="17.2" r="3.6" fill="#D9821E" />
      </g>
      <rect x="29" y="5" width="18.5" height="14.5" rx="3.8" fill="#B9C7BA" />
      <rect x="32.2" y="8.2" width="12.1" height="8.1" rx="1.8" fill="#102421" />
      <circle cx="35.8" cy="12.2" r="1.4" fill="#66E6D6" />
      <circle cx="40.7" cy="12.2" r="1.4" fill="#66E6D6" />
      <circle cx="38.2" cy="3.6" r="1.6" fill="#4A9C48" />
    </svg>
  )
}
