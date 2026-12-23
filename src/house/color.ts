import { clamp, mix } from './math'

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** A colour as it looks in dimmer or brighter light. */
export const lit = (hex: string, light: number) =>
  `rgb(${channels(hex)
    .map((c) => Math.round(clamp(c * light, 0, 255)))
    .join(' ')})`

/** A colour part of the way between two others. */
export function blend(from: string, to: string, amount: number) {
  const end = channels(to)
  return `rgb(${channels(from)
    .map((c, i) => Math.round(mix(c, end[i], amount)))
    .join(' ')})`
}
