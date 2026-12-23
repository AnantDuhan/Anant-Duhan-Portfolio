import { reducedMotion } from './dom'
import { ZONES, type Zone } from './geometry'
import { mix } from './math'

/** How bright each zone is, from 0 (off) to 1 (full mains power). */
export const level = Object.fromEntries(ZONES.map((zone) => [zone, 0])) as Record<Zone, number>

/** A brightness at a moment. `null` means whatever it was when the change began. */
type Keyframe = [ms: number, brightness: number | null]
interface Change {
  keys: Keyframe[]
  startsAt: number
  from: number | null
}
const changes: Partial<Record<Zone, Change>> = {}

function change(zone: Zone, keys: Keyframe[], delay: number) {
  changes[zone] = { keys, startsAt: performance.now() + delay, from: null }
}

export function switchOff(zone: Zone) {
  // Bulbs fade for a moment. The tube light in the sorting room just stops.
  change(zone, [[0, null], [zone === 'sorting' ? 40 : 170, 0]], 0)
}

export function switchOn(zone: Zone, to: number, delay = 0) {
  if (reducedMotion.matches) return change(zone, [[0, to]], delay)
  if (zone === 'sorting') {
    // A tube light flickers before it catches.
    return change(zone, [[0, 0], [50, to * 0.9], [90, 0.05], [230, 0.1], [270, to], [320, to * 0.2], [470, to * 0.25], [520, to]], delay)
  }
  change(zone, [[0, null], [90, to * 0.7], [140, to * 0.45], [380, to]], delay)
}

/** Moves every running change along. Returns true if any light moved. */
export function stepLights(time: number): boolean {
  let moved = false
  for (const zone of ZONES) {
    const current = changes[zone]
    if (!current || time < current.startsAt) continue
    current.from ??= level[zone]

    const { keys, startsAt, from } = current
    const ms = time - startsAt
    const brightness = (i: number) => keys[i][1] ?? from
    let i = 0
    while (i < keys.length - 1 && ms >= keys[i + 1][0]) i++

    if (i === keys.length - 1) {
      level[zone] = brightness(i)
      delete changes[zone]
    } else {
      level[zone] = mix(brightness(i), brightness(i + 1), (ms - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))
    }
    moved = true
  }
  return moved
}
