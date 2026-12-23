import { byId, context2d, reducedMotion } from './dom'
import { drawFans, stepFans } from './fans'
import { ROOMS, WHOLE_HOUSE, ZONES, type Room, type Zone } from './geometry'
import { stepLights, switchOn } from './lights'
import { ease } from './math'
import { restartNight, stepNight } from './night'
import { darkness, startOffline } from './power'
import { drawClockHand, stepReports } from './rooms/clock'
import { drawBread } from './rooms/kitchen'
import './rooms/lobby'
import { drawCatEyes, stepClosingLine } from './rooms/roof'
import { drawTag, stepShop } from './rooms/shop'
import { drawParcels, stepBelt } from './rooms/sorting'
import { stageFor } from './stage'
import { note } from './toasts'
import { loadCloseUps, loadHouse, paint, views, type View } from './view'

/* ---------- the loop, at about 30 frames a second ---------- */

const FRAME = 30
let previous = 0

function frame(time: number) {
  requestAnimationFrame(frame)
  if (time - previous < FRAME) return
  const dt = Math.min(0.1, (time - previous) / 1000)
  previous = time

  const lightsMoved = stepLights(time)
  const sunMoved = stepNight(time)
  const darknessMoved = stepDarkness(dt)
  stepReports(time)
  stepClosingLine()
  stepFans(dt)
  stepBelt(dt)
  stepShop(time)

  for (const view of views) {
    if (lightsMoved || sunMoved || darknessMoved) view.dirty = true
    if (view.visible) drawView(view, time, dt)
  }
}

function stepDarkness(dt: number) {
  if (Math.abs(darkness.now - darkness.goal) <= 0.003) return false
  darkness.now = ease(darkness.now, darkness.goal, darkness.goal > darkness.now ? 16 : 5, dt)
  return true
}

function drawView(view: View, time: number, dt: number) {
  if (moveCamera(view, dt)) view.dirty = true
  if (view.dirty) paint(view)

  const g = context2d(view.canvas)
  g.globalCompositeOperation = 'copy'
  g.drawImage(view.base, 0, 0)
  g.globalCompositeOperation = 'source-over'
  g.globalAlpha = 1

  const stage = stageFor(view, time)
  drawFans(stage)
  drawClockHand(stage)
  drawParcels(stage)
  drawBread(stage)
  drawTag(stage)
  drawCatEyes(stage)
}

/** Eases a view towards its goals. Returns true if anything moved. */
function moveCamera(view: View, dt: number) {
  let moved = false
  view.cropGoal.forEach((goal, i) => {
    if (Math.abs(goal - view.crop[i]) <= 0.0004) return
    view.crop[i] = reducedMotion.matches ? goal : ease(view.crop[i], goal, 3.4, dt)
    moved = true
  })
  for (const zone of ZONES) {
    if (Math.abs(view.open[zone] - view.openGoal[zone]) <= 0.01) continue
    view.open[zone] = ease(view.open[zone], view.openGoal[zone], 6, dt)
    moved = true
  }
  return moved
}

/* ---------- links on the rooms of the big house ---------- */

const LINKS: Record<Room, { section: string; label: string }> = {
  clock: { section: 'work', label: 'Vulnerability reports' },
  study: { section: 'experience', label: 'Experience' },
  sorting: { section: 'sorting', label: 'Event pipeline' },
  kitchen: { section: 'kitchen', label: 'toastcraft' },
  maison: { section: 'projects', label: 'MAISON' },
  lobby: { section: 'lobby', label: 'Single sign-on' },
}

const [houseLeft, houseTop, houseRight, houseBottom] = WHOLE_HOUSE
const houseWidth = houseRight - houseLeft
const houseHeight = houseBottom - houseTop
const percent = (part: number, whole: number) => `${(part / whole) * 100}%`

for (const [room, { section, label }] of Object.entries(LINKS) as [Room, (typeof LINKS)[Room]][]) {
  const [left, top, right, bottom] = ROOMS[room]
  const link = document.createElement('a')
  const name = document.createElement('span')
  link.href = `#${section}`
  link.setAttribute('aria-label', label)
  name.textContent = label
  link.append(name)
  Object.assign(link.style, {
    left: percent(left - houseLeft, houseWidth),
    top: percent(top - houseTop, houseHeight),
    width: percent(right - left, houseWidth),
    height: percent(bottom - top, houseHeight),
  })
  byId('house').append(link)
}

/* ---------- small controls ---------- */

// The corner dock appears once the big switch has scrolled out of sight.
new IntersectionObserver(([entry]) => {
  byId('dock').classList.toggle('on', !entry.isIntersecting && entry.boundingClientRect.top < innerHeight)
}).observe(byId('mains'))

const EMAIL = 'aanantduhan@gmail.com'
byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(EMAIL)
    note('Address copied', `${EMAIL} is on your clipboard.`)
  } catch {
    note("Couldn't copy it", 'Select the address and copy it yourself.', { type: 'error' })
  }
})

/* ---------- start ---------- */

const LIGHTING_ORDER: Zone[] = ['street', 'lobby', 'maison', 'sorting', 'kitchen', 'clock', 'study', 'roof']

async function start() {
  stepClosingLine()
  try {
    await loadHouse()
  } catch {
    byId('loading').textContent = "The house didn't load. Everything it shows is written out below."
    return
  }
  byId('loading').remove()
  restartNight()
  previous = performance.now()
  requestAnimationFrame(frame)
  LIGHTING_ORDER.forEach((zone, i) => switchOn(zone, 1, 250 + i * 150))
  loadCloseUps().catch(() => {}) // the wide pictures are good enough
  if (!navigator.onLine) startOffline()
}
void start()
