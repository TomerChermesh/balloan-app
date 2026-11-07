/**
 * Converts ILS to integer agorot. `toPrecision(15)` strips binary floating-point noise
 * (e.g. 1.005 * 100 = 100.49999999999999) before rounding half away from zero.
 */
export const toAgorot = (ils: number): number => {
  const scaled = Number((ils * 100).toPrecision(15))
  return Math.sign(scaled) * Math.round(Math.abs(scaled))
}

export const fromAgorot = (agorot: number): number => {
  return agorot / 100
}

export const roundToAgorot = (ils: number): number => {
  return fromAgorot(toAgorot(ils))
}

/** Rounds a rate (percentage points) to strip float noise, e.g. 6.1 + -0.5 = 5.6000000000000005. */
export const roundRate = (rate: number): number => {
  return Number(rate.toFixed(10))
}
