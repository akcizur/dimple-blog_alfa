import { useEffect, useState } from 'react'
import { VIEW_MODES, type ViewMode } from '../config/viewModes'

export type Theme = 'light' | 'dark'
export type LightPhase = 'morning' | 'day' | 'evening' | 'night'

export type Preferences = {
  theme: Theme
  viewMode: ViewMode
  spatialMode: boolean
}

const STORAGE_KEYS = {
  theme: 'dimple-theme',
  viewMode: 'dimple-view',
  spatialMode: 'dimple-spatial',
} as const

function getCurrentLightPhase(date = new Date()): LightPhase {
  const hour = date.getHours()

  if (hour >= 5 && hour < 9) return 'morning'
  if (hour >= 9 && hour < 17) return 'day'
  if (hour >= 17 && hour < 21) return 'evening'
  return 'night'
}

function applyLightPhase(phase: LightPhase) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.lightPhase = phase
}

function syncLightPhase() {
  applyLightPhase(getCurrentLightPhase())
}

function applySpatialMode(enabled: boolean) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.spatial = enabled ? 'true' : 'false'
}

function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme

  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor) {
    themeColor.content = theme === 'dark' ? '#141512' : '#f5f4ef'
  }
}

function getInitialPreferences(): Preferences {
  if (typeof window === 'undefined') {
    return { theme: 'light', viewMode: 'list', spatialMode: false }
  }

  let savedTheme: string | null = null
  let savedViewMode: string | null = null
  let savedSpatialMode: string | null = null

  try {
    savedTheme = window.localStorage.getItem(STORAGE_KEYS.theme)
    savedViewMode = window.localStorage.getItem(STORAGE_KEYS.viewMode)
    savedSpatialMode = window.localStorage.getItem(STORAGE_KEYS.spatialMode)
  } catch {
    // Preferences remain usable for this session when storage is unavailable.
  }

  const theme: Theme =
    savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'

  const viewMode: ViewMode =
    savedViewMode && savedViewMode in VIEW_MODES
      ? savedViewMode as ViewMode
      : 'list'

  const spatialMode = savedSpatialMode === 'true'

  applyTheme(theme)
  applySpatialMode(spatialMode)
  syncLightPhase()
  return { theme, viewMode, spatialMode }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState<Preferences>(getInitialPreferences)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, preferences.theme)
      localStorage.setItem(STORAGE_KEYS.viewMode, preferences.viewMode)
      localStorage.setItem(STORAGE_KEYS.spatialMode, String(preferences.spatialMode))
    } catch {
      // Keep the in-memory preferences when storage is unavailable.
    }
  }, [preferences])

  // Shadow direction follows the device's local clock. The light/dark theme
  // itself is never changed automatically and remains under user control.
  useEffect(() => {
    syncLightPhase()
    const intervalId = window.setInterval(syncLightPhase, 5 * 60 * 1000)
    document.addEventListener('visibilitychange', syncLightPhase)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', syncLightPhase)
    }
  }, [])

  function updatePreference<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    // Update the document before React paints the next frame, avoiding a light
    // document background beneath the dark application during the transition.
    if (key === 'theme') applyTheme(value as Theme)
    if (key === 'spatialMode') applySpatialMode(Boolean(value))
    setPreferences(current => ({ ...current, [key]: value }))
  }

  return { preferences, updatePreference }
}
