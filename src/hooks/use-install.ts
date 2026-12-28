import { useSyncExternalStore } from 'react'
import { type InstallMode, installMode } from '@/utils/install'

/** Chrome and Edge fire this before they would show their own install prompt. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'balloan-install-dismissed'
const listeners = new Set<() => void>()
let deferred: InstallPromptEvent | null = null
let dismissed = (() => {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    return false
  }
})()

const notify = () => listeners.forEach((l) => l())

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferred = e as InstallPromptEvent
  notify()
})
window.addEventListener('appinstalled', () => {
  deferred = null
  notify()
})

const subscribe = (onChange: () => void) => {
  listeners.add(onChange)
  return () => void listeners.delete(onChange)
}

const currentMode = (): InstallMode =>
  installMode({
    standalone:
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true,
    hasPrompt: deferred !== null,
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
  })

/** Opens the browser's own install prompt (Chrome, Edge). */
const promptInstall = async () => {
  const prompt = deferred
  if (!prompt) return
  await prompt.prompt()
  await prompt.userChoice.catch(() => undefined)
  deferred = null
  notify()
}

const dismiss = () => {
  dismissed = true
  try {
    window.localStorage.setItem(DISMISS_KEY, '1')
  } catch {
    // Storage blocked: the card just comes back next visit
  }
  notify()
}

/** Whether and how Balloan can be added to the home screen, and whether the offer was waved away. */
export const useInstall = () => {
  const mode = useSyncExternalStore(subscribe, currentMode, () => 'none' as const)
  const isDismissed = useSyncExternalStore(subscribe, () => dismissed, () => true)
  return { mode, canInstall: mode === 'prompt' || mode === 'ios', dismissed: isDismissed, promptInstall, dismiss }
}
