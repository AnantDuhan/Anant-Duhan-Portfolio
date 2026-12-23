// The lobby: a badge decides which rooms stay lit, like role checks behind a single sign-on.

import { byId } from '../dom'
import { ROOM_NAMES, ZONES, type Room } from '../geometry'
import { viewOf } from '../view'

const BADGES: Record<string, { opens: Room[]; line: string }> = {
  visitor: { opens: ['lobby', 'maison'], line: 'A visitor gets the lobby and the shop.' },
  engineer: {
    opens: ['lobby', 'maison', 'sorting', 'kitchen', 'study'],
    line: 'An engineer also gets the sorting room, the kitchen and the study.',
  },
  admin: { opens: ROOM_NAMES, line: 'An admin gets every room.' },
}

document.querySelectorAll<HTMLInputElement>('input[name=badge]').forEach((radio) => {
  radio.addEventListener('change', () => {
    const { opens, line } = BADGES[radio.value]
    const lobby = viewOf('lobby')
    if (lobby) {
      lobby.cropGoal = [-0.061, 0.2, 1.061, 0.86] // step back until all three floors are in view
      for (const zone of ZONES) lobby.openGoal[zone] = zone === 'street' || (opens as string[]).includes(zone) ? 1 : 0
    }
    byId('badge-say').textContent = `${line} These badges are made up for the house, but the idea is the real one.`
  })
})
