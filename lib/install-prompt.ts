'use client'

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type InstallState = { promptEvent: BeforeInstallPromptEvent | null; installed: boolean }

let state: InstallState = { promptEvent: null, installed: false }
const listeners = new Set<() => void>()
let initialized = false

function emit(next: Partial<InstallState>) {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener())
}

function init() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  if (standalone) state = { ...state, installed: true }
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    emit({ promptEvent: event as BeforeInstallPromptEvent })
  })
  window.addEventListener('appinstalled', () => emit({ installed: true, promptEvent: null }))
}

init()

export function subscribeInstall(listener: () => void) {
  init()
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getInstallState = () => state
const serverState: InstallState = { promptEvent: null, installed: false }
export const getServerInstallState = () => serverState

export function consumePrompt() {
  emit({ promptEvent: null })
}
