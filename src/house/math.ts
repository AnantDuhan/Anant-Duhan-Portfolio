export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

/** Moves a value towards its goal, with the same feel at any frame rate. */
export const ease = (value: number, goal: number, rate: number, dt: number) => mix(value, goal, 1 - Math.exp(-dt * rate))
