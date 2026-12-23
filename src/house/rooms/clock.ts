// The clock room: one hand goes round in the two minutes that the old report took.

import { byId } from '../dom'
import { clamp } from '../math'
import { NIGHT_LENGTH, nightPassed, restartNight, secondsHere, timeHere } from '../night'
import type { Stage } from '../stage'
import { note } from '../toasts'

/** Seconds the report takes now. */
const NEW_REPORT = 13
const CLOCK = { x: 0.64941, y: 0.32149, radius: 0.05976 }

const oldBar = byId('bar-old')
const newBar = byId('bar-new')
const oldTime = byId('old-t')
const newTime = byId('new-t')
const dockTime = byId('dock-t')
const dockBar = byId('dock-bar')
const story = byId('clock-say')

let shownSecond = -1
let toldNew = false
let toldOld = false

byId('again').addEventListener('click', () => {
  restartNight()
  toldNew = toldOld = false
})

/** Updates both reports once a second. */
export function stepReports(time: number) {
  const seconds = secondsHere(time)
  const second = Math.floor(seconds)
  if (second === shownSecond) return
  shownSecond = second

  const left = Math.max(0, NIGHT_LENGTH - second)
  const oldDone = left === 0
  const newDone = seconds >= NEW_REPORT
  const oldWidth = `${nightPassed(time) * 100}%`

  oldBar.style.width = dockBar.style.width = oldWidth
  newBar.style.width = `${(clamp(seconds, 0, NEW_REPORT) / NIGHT_LENGTH) * 100}%`
  oldTime.textContent = oldDone ? 'done at 2 min' : `${inWords(left)} left`
  newTime.textContent = newDone ? 'done at 13 s' : `${Math.ceil(NEW_REPORT - seconds)} s left`
  dockTime.textContent = oldDone
    ? 'Old report is done'
    : `Old report, ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left`

  const here = `You've been here for ${timeHere(time)}.`
  if (!newDone) story.textContent = `${here} Both reports are still running.`
  else if (!oldDone) story.textContent = `${here} The old report started when you arrived and is still running.`
  else story.textContent = `${here} The old report finished as the sun came up. Mine was done after 13 seconds.`

  // Say it once, and not to someone who left the tab in the background and came back much later.
  if (newDone && !toldNew) {
    toldNew = true
    if (seconds < 40) note('My report is done', '13 seconds. The old one needs two minutes, so watch the sky.')
  }
  if (oldDone && !toldOld) {
    toldOld = true
    if (seconds < 170) note('Good morning', 'The old report has only just finished.')
  }
}

function inWords(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return minutes ? `${minutes} min ${seconds % 60} s` : `${seconds} s`
}

export function drawClockHand({ g, time, x, y, scale, shows }: Stage) {
  if (!shows('clock')) return
  const radius = CLOCK.radius * scale
  const angle = nightPassed(time) * Math.PI * 2
  const centerX = x(CLOCK.x)
  const centerY = y(CLOCK.y)

  g.strokeStyle = g.fillStyle = '#17100E'
  g.lineCap = 'round'
  g.lineWidth = Math.max(1.5, radius * 0.055)
  g.beginPath()
  g.moveTo(centerX - Math.sin(angle) * radius * 0.16, centerY + Math.cos(angle) * radius * 0.16)
  g.lineTo(centerX + Math.sin(angle) * radius * 0.74, centerY - Math.cos(angle) * radius * 0.74)
  g.stroke()
  g.beginPath()
  g.arc(centerX, centerY, Math.max(1.5, radius * 0.07), 0, 7)
  g.fill()
}
