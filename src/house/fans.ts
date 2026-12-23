import { lit } from './color'
import { reducedMotion } from './dom'
import type { Room } from './geometry'
import { level } from './lights'
import { clamp, ease, mix } from './math'
import type { Stage } from './stage'

interface Fan {
  room: Room
  x: number
  y: number
  radius: number
  /** Height of the ellipse against its width, from the camera's angle. */
  tilt: number
  angle: number
  speed: number
}

const FULL_SPEED = 11
const BLADES = 3

const fans: Fan[] = [
  { room: 'study', x: 0.34747, y: 0.26607, radius: 0.05173, tilt: 0.0507, angle: Math.random() * 6, speed: 10 },
  { room: 'sorting', x: 0.43383, y: 0.45627, radius: 0.05161, tilt: 0.0935, angle: Math.random() * 6, speed: 10 },
]

/** Without power the fans take a few seconds to run down. */
export function stepFans(dt: number) {
  for (const fan of fans) {
    const powered = level[fan.room] > 0.25
    fan.speed = reducedMotion.matches ? 0 : ease(fan.speed, powered ? FULL_SPEED : 0, powered ? 1.5 : 0.85, dt)
    fan.angle += fan.speed * dt
  }
}

export function drawFans({ g, x, y, scale, shows, brightness }: Stage) {
  for (const fan of fans) {
    if (!shows(fan.room)) continue
    const radius = fan.radius * scale
    const centerX = x(fan.x)
    const centerY = y(fan.y)
    const color = lit('#EFE4D0', brightness(fan.room))
    const blur = clamp((fan.speed - 4) / 6, 0, 1)

    g.fillStyle = color
    if (blur > 0) {
      g.globalAlpha = 0.13 * blur
      g.beginPath()
      g.ellipse(centerX, centerY, radius, Math.max(1.5, radius * fan.tilt), 0, 0, 7)
      g.fill()
    }

    g.globalAlpha = mix(1, 0.28, blur)
    for (let blade = 0; blade < BLADES; blade++) {
      const angle = fan.angle + blade * 2.0944
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      const halfWidth = radius * 0.085
      g.beginPath()
      for (const [along, side] of [[0.16, -1], [1, -1], [1, 1], [0.16, 1]]) {
        g.lineTo(
          centerX + radius * along * cos - side * halfWidth * sin,
          centerY + (radius * along * sin + side * halfWidth * cos) * fan.tilt + (side > 0 ? Math.max(1, radius * 0.012) : 0),
        )
      }
      g.fill()
    }
    g.globalAlpha = 1
  }
}
