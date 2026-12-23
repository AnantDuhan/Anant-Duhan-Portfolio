// The roof: a cat whose eyes show only in the dark, and the closing line of the page.

import { byId } from '../dom'
import { ROOF_LINE } from '../geometry'
import { level } from '../lights'
import { clamp } from '../math'
import { secondsHere, timeHere } from '../night'
import { count, darkness } from '../power'
import type { Stage } from '../stage'

const EYES = [{ x: 0.43471, y: 0.19669 }, { x: 0.43919, y: 0.19669 }]

let shown = ''

/** Tells visitors how long they stayed and how often they cut the power. Refreshed every five seconds. */
export function stepClosingLine() {
  const current = `${Math.floor(secondsHere() / 5)} ${count.cuts}`
  if (current === shown) return
  shown = current

  const { cuts } = count
  const times = cuts === 1 ? 'once' : cuts === 2 ? 'twice' : `${cuts} times`
  const power = cuts ? `and cut the power ${times}.` : 'and never cut the power. The switch is in the corner.'
  byId('end-say').textContent =
    `You've been here for ${timeHere()} ${power} I'm open to backend and full-stack roles, so write to me.`
}

export function drawCatEyes({ g, time, x, y, scale, top }: Stage) {
  if (top >= ROOF_LINE || level.roof >= 0.3 || darkness.now <= 0.12) return
  const s = (time - darkness.since) / 1000
  const blinking = s % 2.7 > 2.56
  const open = s < 0.5 || blinking ? 0 : clamp((s - 0.5) * 6, 0, 1)
  if (!open) return

  const radius = 0.0018 * scale
  g.fillStyle = '#E6F56A'
  g.globalAlpha = open
  for (const eye of EYES) {
    g.beginPath()
    g.ellipse(x(eye.x), y(eye.y), radius, radius * 0.8, 0, 0, 7)
    g.fill()
  }
  g.globalAlpha = 1
}
