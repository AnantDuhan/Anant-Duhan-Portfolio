import { blend } from './color'
import { clamp } from './math'

/** Seconds from dark to sunrise: exactly as long as the old vulnerability report took. */
export const NIGHT_LENGTH = 120

/** `sun` is 0 at night and 1 once it is up. */
export const night = { startedAt: performance.now(), sun: 0 }

export const secondsHere = (time = performance.now()) => (time - night.startedAt) / 1000
/** How much of the night has passed, from 0 to 1. */
export const nightPassed = (time = performance.now()) => clamp(secondsHere(time) / NIGHT_LENGTH, 0, 1)

/** The visitor's time on the page in words, such as "1 min 5 s". */
export function timeHere(time = performance.now()) {
  const seconds = Math.floor(secondsHere(time))
  const minutes = Math.floor(seconds / 60)
  return minutes ? `${minutes} min ${seconds % 60} s` : `${seconds} s`
}

/** The page's own colours at night and at sunrise. house.css reads them as custom properties. */
const PAGE_COLORS = {
  '--ground': ['#24121A', '#8E3527'],
  '--glow': ['#4A1F33', '#EE9A58'],
  '--deep': ['#1A0C12', '#5E2019'],
  '--soft': ['#EBCDB9', '#FFE3D0'],
}

export function restartNight() {
  night.startedAt = performance.now()
}

let coloredSecond = -1

/** Moves the sun along. Returns true when the house needs repainting. */
export function stepNight(time: number): boolean {
  const risen = nightPassed(time) ** 1.5 // slow at first, like a real dawn
  const second = Math.floor(secondsHere(time))
  if (second !== coloredSecond) {
    coloredSecond = second
    for (const [property, [dark, light]] of Object.entries(PAGE_COLORS)) {
      document.documentElement.style.setProperty(property, blend(dark, light, risen))
    }
  }

  const visibleStep = Math.abs(risen - night.sun) > 0.004
  const justFinished = risen === 1 && night.sun !== 1
  const restarted = risen < night.sun
  if (!visibleStep && !justFinished && !restarted) return false
  night.sun = risen
  return true
}
