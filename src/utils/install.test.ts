import { describe, expect, it } from 'vitest'
import { installMode, isIosDevice } from '@/utils/install'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'

const base = { standalone: false, hasPrompt: false, userAgent: MAC, platform: 'MacIntel', maxTouchPoints: 0 }

describe('isIosDevice', () => {
  it('spots an iPhone', () => expect(isIosDevice(IPHONE, 'iPhone', 5)).toBe(true))
  it('spots an iPad that reports itself as a Mac', () => expect(isIosDevice(MAC, 'MacIntel', 5)).toBe(true))
  it('leaves a desktop Mac alone', () => expect(isIosDevice(MAC, 'MacIntel', 0)).toBe(false))
})

describe('installMode', () => {
  it('is installed when running from the home screen', () => {
    expect(installMode({ ...base, standalone: true, hasPrompt: true })).toBe('installed')
  })
  it('uses the browser prompt when there is one', () => {
    expect(installMode({ ...base, hasPrompt: true })).toBe('prompt')
  })
  it('falls back to the Safari steps on iPhone', () => {
    expect(installMode({ ...base, userAgent: IPHONE, platform: 'iPhone', maxTouchPoints: 5 })).toBe('ios')
  })
  it('offers nothing on a desktop browser without a prompt', () => {
    expect(installMode(base)).toBe('none')
  })
})
