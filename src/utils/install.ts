/** How this browser can put the site on the home screen. */
export type InstallMode = 'installed' | 'prompt' | 'ios' | 'none'

export interface InstallEnv {
  /** `display-mode: standalone` matches, or iOS reports `navigator.standalone` */
  standalone: boolean
  /** Chrome or Edge handed over its install prompt (`beforeinstallprompt`) */
  hasPrompt: boolean
  userAgent: string
  platform: string
  maxTouchPoints: number
}

/** iPhone and iPad. iPadOS reports itself as a Mac, so a Mac with touch counts too. */
export const isIosDevice = (userAgent: string, platform: string, maxTouchPoints: number): boolean =>
  /iphone|ipad|ipod/i.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)

export const installMode = (env: InstallEnv): InstallMode => {
  if (env.standalone) return 'installed'
  if (env.hasPrompt) return 'prompt'
  if (isIosDevice(env.userAgent, env.platform, env.maxTouchPoints)) return 'ios'
  return 'none'
}
