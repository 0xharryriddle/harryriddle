'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
export type LightingMode = 'morning' | 'golden' | 'night'

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  lighting: LightingMode
  setLighting: (mode: LightingMode) => void
  cycleLighting: () => void
  paletteOpen: boolean
  setPaletteOpen: (open: boolean | ((prev: boolean) => boolean)) => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

const STORAGE_KEY = 'ntc-theme'
const LIGHTING_STORAGE_KEY = 'ntc-lighting'

const LIGHTING_ORDER: LightingMode[] = ['morning', 'golden', 'night']

function isLightingMode(value: string | null): value is LightingMode {
  return value === 'morning' || value === 'golden' || value === 'night'
}

function lightingToTheme(mode: LightingMode): Theme {
  return mode === 'night' ? 'dark' : 'light'
}

function applyDocumentLighting(mode: LightingMode) {
  const theme = lightingToTheme(mode)
  try {
    document.documentElement.setAttribute('data-lighting', mode)
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
  } catch {
    // Ignore DOM access issues
  }
}

function persistLighting(mode: LightingMode) {
  try {
    window.localStorage.setItem(LIGHTING_STORAGE_KEY, mode)
    window.localStorage.setItem(STORAGE_KEY, lightingToTheme(mode))
  } catch {
    // Ignore storage access restrictions
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [lighting, setLightingState] = useState<LightingMode>('morning')
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    try {
      const storedLighting = window.localStorage.getItem(LIGHTING_STORAGE_KEY)
      const storedTheme = window.localStorage.getItem(STORAGE_KEY)
      const next: LightingMode = isLightingMode(storedLighting)
        ? storedLighting
        : storedTheme === 'dark'
          ? 'night'
          : 'morning'
      setLightingState(next)
      applyDocumentLighting(next)
    } catch {
      setLightingState('morning')
      applyDocumentLighting('morning')
    }
  }, [])

  const setLighting = useCallback((next: LightingMode) => {
    setLightingState(next)
    applyDocumentLighting(next)
    persistLighting(next)
  }, [])

  const cycleLighting = useCallback(() => {
    setLightingState((prev) => {
      const next = LIGHTING_ORDER[(LIGHTING_ORDER.indexOf(prev) + 1) % LIGHTING_ORDER.length]
      applyDocumentLighting(next)
      persistLighting(next)
      return next
    })
  }, [])

  const setTheme = useCallback(
    (next: Theme) => {
      setLighting(next === 'dark' ? 'night' : 'morning')
    },
    [setLighting],
  )

  const toggleTheme = useCallback(() => {
    setLightingState((prev) => {
      const next: LightingMode = prev === 'night' ? 'morning' : 'night'
      applyDocumentLighting(next)
      persistLighting(next)
      return next
    })
  }, [])

  const theme = lightingToTheme(lighting)

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        lighting,
        setLighting,
        cycleLighting,
        paletteOpen,
        setPaletteOpen,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return ctx
}
