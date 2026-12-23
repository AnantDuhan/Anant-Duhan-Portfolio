// The sorting room: a damaged parcel gets three tries, then the red bin, while the rest wait in order.
// It works like the Kafka pipeline beside it, with retries, a dead-letter queue and ordered processing.

import { lit } from '../color'
import { byId, reducedMotion } from '../dom'
import { level } from '../lights'
import { mix } from '../math'
import type { Stage } from '../stage'

interface Parcel {
  /** 0 to 1 along the belt. */
  at: number
  damaged: boolean
  /** Set once it leaves the belt. `fallen` runs from 0 to 1. */
  drop?: { bin: keyof typeof BINS; fallen: number }
}

const BELT = { from: 0.2066, to: 0.39247, y: 0.56086 }
const BINS = { red: { x: 0.42539, y: 0.5712 }, blue: { x: 0.46869, y: 0.5712 } }
const BELT_SECONDS = 5.2
const DROP_SECONDS = 0.62
const TRY_SECONDS = 0.85
const TRIES = 3
const SPACING = 0.32

let parcels: Parcel[] = [0.82, 0.5, 0.18].map((at) => ({ at, damaged: false }))
let untilNext = SPACING
let damageNext = false
let tries = 0
/** Seconds left of the current try. The belt stands still while it runs. */
let trying = 0
let setAside = 0
let runUntil = 0

const button = byId<HTMLButtonElement>('damage')
const say = (message: string) => {
  byId('sort-say').textContent = message
}

button.addEventListener('click', () => {
  const [furthest] = parcels.filter((p) => !p.damaged && !p.drop && p.at < 0.78).sort((a, b) => b.at - a.at)
  if (furthest) furthest.damaged = true
  else damageNext = true
  runUntil = performance.now() + 16_000
  button.disabled = true
  say('Torn open. It will be tried three times.')
})

export function stepBelt(dt: number) {
  // No power, no belt. With reduced motion it runs only after a parcel is damaged.
  if (level.sorting < 0.25 || (reducedMotion.matches && performance.now() > runUntil)) return

  for (const { drop } of parcels) if (drop) drop.fallen += dt / DROP_SECONDS
  parcels = parcels.filter(({ drop }) => !drop || drop.fallen < 1)

  if (trying > 0) {
    trying -= dt
    if (trying <= 0) finishTry()
    return
  }

  const step = dt / BELT_SECONDS
  for (const parcel of parcels) {
    if (parcel.drop) continue
    parcel.at = Math.min(1, parcel.at + step)
    if (parcel.at < 1) continue
    if (parcel.damaged) {
      trying = TRY_SECONDS
      tries = 0
    } else {
      parcel.drop = { bin: 'blue', fallen: 0 }
    }
  }

  untilNext -= step
  if (untilNext <= 0) {
    parcels.push({ at: -0.12, damaged: damageNext })
    damageNext = false
    untilNext = SPACING
  }
}

function finishTry() {
  tries++
  if (tries < TRIES) {
    trying = TRY_SECONDS
    say(`Try ${tries} of ${TRIES} failed. The parcels behind it wait in order.`)
    return
  }
  const damaged = parcels.find((p) => p.damaged && !p.drop)
  if (damaged) damaged.drop = { bin: 'red', fallen: 0 }
  setAside++
  tries = 0
  button.disabled = false
  say(`Three tries, then the red bin. Everything behind it carried on in order. ${setAside} set aside, none lost.`)
}

export function drawParcels({ g, time, width, height, x, y, scale, shows, brightness }: Stage) {
  if (!shows('sorting')) return
  const light = brightness('sorting')
  const w = 0.0288 * scale
  const h = 0.0232 * scale
  const beltY = y(BELT.y) + h * 0.04

  for (const { at, damaged, drop } of parcels) {
    let left = x(mix(BELT.from, BELT.to, at))
    let bottom = beltY
    let turn = 0
    let floor = height * 2 // nothing hides a parcel on the belt from below

    if (drop) {
      const bin = BINS[drop.bin]
      const t = drop.fallen
      left = mix(x(BELT.to), x(bin.x), Math.min(1, t * 1.15))
      bottom = mix(beltY, y(bin.y) + h * 1.25, t * t) - Math.sin(Math.min(1, t * 1.1) * Math.PI) * h * 1.5
      turn = t * (drop.bin === 'blue' ? 0.5 : 0.3)
      floor = y(bin.y) + h * 0.12
    } else if (damaged && trying > 0 && at >= 1) {
      left += Math.sin(time / 26) * w * 0.06 // it rattles while it is being tried
    }

    g.save()
    g.beginPath()
    g.rect(drop ? 0 : x(BELT.from), 0, width, floor)
    g.clip()
    g.translate(left, bottom)
    g.rotate(turn)
    drawParcel(g, w, h, damaged, light)
    g.restore()
  }
}

/** Draws a parcel standing on 0,0 and centred on it. */
function drawParcel(g: CanvasRenderingContext2D, w: number, h: number, damaged: boolean, light: number) {
  const card = damaged ? '#B5482F' : '#C68F55'
  const left = -w / 2
  const top = -h
  const lid = h * 0.2

  g.fillStyle = lit(card, light * 1.18)
  g.beginPath()
  g.moveTo(left, top)
  g.lineTo(left + lid * 0.5, top - lid)
  g.lineTo(-left - lid * 0.5, top - lid)
  g.lineTo(-left, top)
  g.fill()
  g.fillStyle = lit(card, light * 0.92)
  g.fillRect(left, top, w, h)

  // tape
  g.fillStyle = lit('#EBD5AE', light)
  g.fillRect(-w * 0.055, top, w * 0.11, h)
  g.fillRect(-w * 0.055, top - lid, w * 0.11, lid)

  if (damaged) {
    g.fillStyle = lit('#24121A', 1)
    g.beginPath()
    g.moveTo(left + w * 0.1, top)
    for (let i = 0; i <= 5; i++) g.lineTo(left + w * (0.1 + i * 0.06), top + h * (i % 2 ? 0.22 : 0.5))
    g.lineTo(left + w * 0.4, top)
    g.fill()
  } else {
    // address label
    g.fillStyle = lit('#FFF7EA', light)
    g.fillRect(left + w * 0.6, top + h * 0.5, w * 0.3, h * 0.3)
  }
}
