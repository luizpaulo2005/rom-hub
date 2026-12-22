import { useSyncExternalStore } from 'react'

const storageKey = 'analytics-consent'

type ConsentChoice = 'granted' | 'denied'

// pending: ainda no servidor/hidratação; unset: não escolheu;
// dnt: o navegador manda Do Not Track, então nem perguntamos
type AnalyticsConsent = ConsentChoice | 'pending' | 'unset' | 'dnt'

const listeners = new Set<() => void>()

// vale quando o localStorage está bloqueado: a escolha dura até o reload
let fallback: ConsentChoice | null = null

const readStored = () => {
  try {
    return localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

const getSnapshot = (): AnalyticsConsent => {
  if (navigator.doNotTrack === '1') return 'dnt'

  const stored = readStored() ?? fallback

  return stored === 'granted' || stored === 'denied' ? stored : 'unset'
}

const getServerSnapshot = (): AnalyticsConsent => 'pending'

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  // mudança feita em outra aba
  window.addEventListener('storage', listener)

  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

const setAnalyticsConsent = (choice: ConsentChoice) => {
  fallback = choice

  try {
    localStorage.setItem(storageKey, choice)
  } catch {
    // sem localStorage, fica só o fallback em memória
  }

  listeners.forEach((listener) => listener())
}

const useAnalyticsConsent = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

export { setAnalyticsConsent, useAnalyticsConsent }
