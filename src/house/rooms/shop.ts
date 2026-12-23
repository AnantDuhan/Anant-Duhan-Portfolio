// MAISON: two buyers, one lamp. The first press gets the hold, like the store's atomic stock update.

import { byId } from '../dom'
import { clamp } from '../math'
import type { Stage } from '../stage'
import { viewOf } from '../view'

type Buyer = 'A' | 'B'

/** How long the second buyer has to turn up before it stops being a race. */
const RACE_WINDOW = 420
const HOLD_FOR = 6000
const LAMP = { x: 0.43686, y: 0.73309 }

let heldBy: Buyer | null = null
let heldUntil = 0
let first: { buyer: Buyer; at: number } | null = null
let raceTimer = 0

const buttons: Record<Buyer, HTMLButtonElement> = { A: byId('buy-a'), B: byId('buy-b') }
const say = (message: string) => {
  byId('race-say').textContent = message
}

function hold(buyer: Buyer, message: string) {
  heldBy = buyer
  heldUntil = performance.now() + HOLD_FOR
  first = null
  buttons.A.disabled = buttons.B.disabled = true
  say(message)
}

/** `at` is the browser's own timestamp of the press, so the gap is real. */
function press(buyer: Buyer, at: number) {
  if (heldBy) return
  if (!first) {
    first = { buyer, at }
    raceTimer = window.setTimeout(
      () => hold(buyer, `Only Buyer ${buyer} turned up, so there was no race. Try pressing both together.`),
      RACE_WINDOW,
    )
    return
  }
  if (first.buyer === buyer) return
  clearTimeout(raceTimer)
  const gap = Math.abs(at - first.at)
  const ahead = gap < 1 ? 'less than a millisecond' : `${Math.round(gap)} ms`
  hold(first.buyer, `Buyer ${first.buyer} got the hold, ${ahead} ahead. Buyer ${buyer} was told it's gone.`)
}

for (const buyer of ['A', 'B'] as const) {
  const button = buttons[buyer]
  // pointerdown, not click: two thumbs on a phone never make two clicks at once.
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault()
    press(buyer, event.timeStamp)
  })
  button.addEventListener('keydown', (event) => {
    if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return
    event.preventDefault()
    press(buyer, event.timeStamp)
  })
  button.addEventListener('contextmenu', (event) => event.preventDefault())
}

addEventListener('keydown', (event) => {
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || !viewOf('maison')?.visible) return
  const key = event.key.toLowerCase()
  if (key === 'a') press('A', event.timeStamp)
  if (key === 'l') press('B', event.timeStamp)
})

/** Puts the lamp back on sale once the hold runs out. */
export function stepShop(time: number) {
  if (!heldBy || time <= heldUntil) return
  heldBy = null
  buttons.A.disabled = buttons.B.disabled = false
  say('Nobody paid in time, so the lamp went back on sale. Try again.')
}

/** A paper tag tied to the lamp. Held stock stays on the shelf until it is paid for or the hold runs out. */
export function drawTag({ g, view, time, width, height, x, y, scale, shows }: Stage) {
  if (!heldBy || !shows('maison')) return
  const closeUp = view === 'maison'
  const size = height * (closeUp ? 0.06 : 0.014)
  const secondsLeft = Math.max(1, Math.ceil((heldUntil - time) / 1000))
  const text = closeUp ? `Held for Buyer ${heldBy}, ${secondsLeft} s to pay` : 'Held'
  const lampX = x(LAMP.x)
  const lampY = y(LAMP.y)
  const lampRadius = 0.02 * scale

  g.font = `700 ${size}px Mukta, sans-serif`
  const tagWidth = g.measureText(text).width + size * 2
  const tagX = clamp(lampX - tagWidth - lampRadius * 0.8, size * 0.4, width - tagWidth - size * 0.4)
  const tagY = lampY - size * 2.6
  const holeX = tagX + tagWidth - size * 0.5
  const holeY = tagY + size * 0.85

  // string
  g.strokeStyle = '#FFF1DC'
  g.lineWidth = Math.max(1, size * 0.07)
  g.beginPath()
  g.moveTo(holeX, holeY)
  g.quadraticCurveTo(lampX - lampRadius * 0.2, tagY + size * 0.5, lampX - lampRadius * 0.15, lampY - size * 0.2)
  g.stroke()

  // tag and its hole
  g.fillStyle = '#FFF1DC'
  g.beginPath()
  g.roundRect(tagX, tagY, tagWidth, size * 1.7, size * 0.3)
  g.fill()
  g.fillStyle = '#B9482F'
  g.beginPath()
  g.arc(holeX, holeY, size * 0.16, 0, 7)
  g.fill()

  g.fillStyle = '#24121A'
  g.textBaseline = 'middle'
  g.fillText(text, tagX + size * 0.6, tagY + size * 0.92)
}
