import { byId } from './dom'
import { ZONES, type Zone } from './geometry'
import { switchOff, switchOn } from './lights'
import { note } from './toasts'

/** `cut` is the 1.1 seconds between losing the mains and the inverter battery taking over. */
type Power = 'mains' | 'cut' | 'battery'

const BATTERY_AFTER = 1100
// The battery runs the rooms, a little dimmer. It leaves out the roof and the street.
const ON_BATTERY: Zone[] = ['lobby', 'maison', 'sorting', 'kitchen', 'clock', 'study']

let power: Power = 'mains'
let reallyOffline = false

/** How much a power cut darkens the picture. `now` follows `goal` in the main loop. */
export const darkness = { now: 0, goal: 0, since: 0 }
export const count = { cuts: 0 }

const switches = [byId('mains'), byId('mains2')]
const say = (message: string) => {
  byId('status').textContent = message
}
const showSwitches = () => switches.forEach((s) => s.setAttribute('aria-checked', String(power === 'mains')))

export function cutPower() {
  if (power !== 'mains') return
  power = 'cut'
  count.cuts++
  darkness.goal = 0.6
  darkness.since = performance.now()
  showSwitches()
  ZONES.forEach((zone) => switchOff(zone))
  say('Dark.')
  setTimeout(startBattery, BATTERY_AFTER)
}

function startBattery() {
  if (power !== 'cut') return
  power = 'battery'
  darkness.goal = 0.22
  ON_BATTERY.forEach((zone, i) => switchOn(zone, 0.86, i * 110))
  say(
    reallyOffline
      ? "You're offline for real. The inverter battery took over, and this page still works."
      : 'Back in 1.1 seconds. The inverter battery kept the rooms and dropped the fairy lights.',
  )
}

function restorePower() {
  if (power === 'mains') return
  power = 'mains'
  darkness.goal = 0
  showSwitches()
  ZONES.forEach((zone, i) => switchOn(zone, 1, i * 60))
  say('Mains are back, fairy lights too. Tap a room to go in.')
}

switches.forEach((s) => s.addEventListener('click', () => (power === 'mains' ? cutPower() : restorePower())))

// Losing the internet connection cuts the power too.
addEventListener('offline', () => {
  reallyOffline = true
  cutPower()
  note("You're offline", 'The house is on battery. Everything on this page still works.')
})
addEventListener('online', () => {
  reallyOffline = false
  restorePower()
  note("You're back online", 'The mains are on again.')
})

/** For a visitor who was already offline when the page opened. */
export function startOffline() {
  reallyOffline = true
  setTimeout(cutPower, 2200)
}
