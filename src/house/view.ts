import { byId, context2d } from './dom'
import {
  CLOSE_UP, FULL_PICTURE, ROOF_LINE, ROOF_TERRACE, ROOMS, ROOM_NAMES, WHOLE_HOUSE, ZONES,
  type Box, type Room, type Zone,
} from './geometry'
import { level } from './lights'
import { night } from './night'
import fullDawn from './pictures/full-dawn.webp'
import fullLights from './pictures/full-lights.webp'
import fullNight from './pictures/full-night.webp'
import roomsDawn from './pictures/rooms-dawn.webp'
import roomsLights from './pictures/rooms-lights.webp'
import roomsNight from './pictures/rooms-night.webp'
import { darkness } from './power'

/*
 * The house is three renders of one 3D model: moonlight, the light that every lamp adds, and sunrise.
 * Adding the lamps back one zone at a time lets any room go dark, flicker or come back on its own.
 */

/** One canvas on the page: the whole house, the roof terrace or a single room. */
export interface View {
  name: 'house' | 'roof' | Room
  canvas: HTMLCanvasElement
  /** The house without its moving parts. Repainted only when the light or the crop changes. */
  base: HTMLCanvasElement
  dirty: boolean
  visible: boolean
  /** The part of the picture on show. It moves towards `cropGoal`, like a camera. */
  crop: Box
  cropGoal: Box
  /** How much of each zone's light this view lets through, from 0 to 1. The badges change it. */
  open: Record<Zone, number>
  openGoal: Record<Zone, number>
}

const everythingOpen = () => Object.fromEntries(ZONES.map((zone) => [zone, 1])) as Record<Zone, number>

/** Pulls the edges in a little, so a room's view never shows its door frame. */
const inset = ([left, top, right, bottom]: Box): Box => [left + 0.0016, top + 0.0018, right - 0.0016, bottom - 0.0018]

const CROPS: Record<View['name'], Box> = {
  house: WHOLE_HOUSE,
  roof: ROOF_TERRACE,
  study: inset(ROOMS.study),
  clock: inset(ROOMS.clock),
  sorting: inset(ROOMS.sorting),
  kitchen: inset(ROOMS.kitchen),
  maison: inset(ROOMS.maison),
  lobby: [0.5101, 0.6456, 0.808, 0.8208],
}

function createView(canvas: HTMLCanvasElement, name: View['name']): View {
  return {
    name,
    canvas,
    base: document.createElement('canvas'),
    dirty: true,
    visible: false,
    crop: [...CROPS[name]],
    cropGoal: [...CROPS[name]],
    open: everythingOpen(),
    openGoal: everythingOpen(),
  }
}

export const views: View[] = [createView(byId('c-house'), 'house')]
document.querySelectorAll<HTMLCanvasElement>('canvas[data-room]').forEach((canvas) => {
  views.push(createView(canvas, canvas.dataset.room as View['name']))
})
export const viewOf = (name: View['name']) => views.find((view) => view.name === name)

/* ---------- pictures ---------- */

interface Pictures {
  night: HTMLImageElement
  lights: HTMLImageElement
  dawn: HTMLImageElement
}
let wide: Pictures | null = null
let closeUp: Pictures | null = null

async function load(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

async function loadSet(...sources: [night: string, lights: string, dawn: string]): Promise<Pictures> {
  const [nightPicture, lights, dawn] = await Promise.all(sources.map(load))
  return { night: nightPicture, lights, dawn }
}

const repaintAll = () => views.forEach((view) => { view.dirty = true })

export async function loadHouse() {
  wide = await loadSet(fullNight, fullLights, fullDawn)
  repaintAll()
}

/** Sharper pictures for the single rooms. The page works without them. */
export async function loadCloseUps() {
  closeUp = await loadSet(roomsNight, roomsLights, roomsDawn)
  repaintAll()
}

/* ---------- painting ---------- */

/** Turns a position in the picture into pixels on one view's canvas. */
export function projection({ canvas, crop: [left, top, right, bottom] }: View) {
  const scaleX = canvas.width / (right - left)
  const scaleY = canvas.height / (bottom - top)
  return {
    scaleX,
    scaleY,
    x: (position: number) => (position - left) * scaleX,
    y: (position: number) => (position - top) * scaleY,
  }
}

export function showsRoom({ crop: [left, top, right, bottom] }: View, room: Room) {
  const [a, b, c, d] = ROOMS[room]
  return c > left && a < right && d > top && b < bottom
}

const showsZone = (view: View, zone: Zone) =>
  zone === 'street' || (zone === 'roof' ? view.crop[1] <= ROOF_LINE : showsRoom(view, zone))

const inside = (inner: Box, outer: Box) =>
  inner[0] >= outer[0] && inner[1] >= outer[1] && inner[2] <= outer[2] && inner[3] <= outer[3]

/** Clips to one zone, so its lamps can be added without touching the rest. */
function clipTo(g: CanvasRenderingContext2D, zone: Zone, { x, y }: ReturnType<typeof projection>) {
  const { width, height } = g.canvas
  const roofLine = Math.max(0, y(ROOF_LINE))
  const addRoom = (room: Room) => {
    const [left, top, right, bottom] = ROOMS[room]
    g.rect(x(left), y(top), x(right) - x(left), y(bottom) - y(top))
  }

  g.beginPath()
  if (zone === 'roof') {
    g.rect(0, 0, width, roofLine)
    g.clip()
  } else if (zone === 'street') {
    // Everything under the roof, with the six rooms cut out of it.
    g.rect(0, roofLine, width, height)
    ROOM_NAMES.forEach(addRoom)
    g.clip('evenodd')
  } else {
    addRoom(zone)
    g.clip()
  }
}

export function paint(view: View) {
  if (!wide) return
  const g = context2d(view.base)
  const { width, height } = view.base
  const project = projection(view)
  const { x, y, scaleX, scaleY } = project

  const sharper = inside(view.crop, CLOSE_UP) ? closeUp : null
  const pictures = sharper ?? wide
  const [left, top, right, bottom] = sharper ? CLOSE_UP : FULL_PICTURE
  const draw = (picture: HTMLImageElement) =>
    g.drawImage(picture, x(left), y(top), (right - left) * scaleX, (bottom - top) * scaleY)

  g.globalCompositeOperation = 'source-over'
  g.globalAlpha = 1
  g.clearRect(0, 0, width, height)
  draw(pictures.night)
  if (night.sun > 0) {
    g.globalAlpha = night.sun
    draw(pictures.dawn)
    g.globalAlpha = 1
  }
  if (darkness.now > 0.005) {
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = `rgba(12, 5, 12, ${darkness.now})`
    g.fillRect(0, 0, width, height)
  }

  // Lamps matter less as the sun comes up.
  g.globalCompositeOperation = 'lighter'
  const daylight = 1 - 0.78 * night.sun
  for (const zone of ZONES) {
    const light = level[zone] * view.open[zone] * daylight
    if (light < 0.008 || !showsZone(view, zone)) continue
    g.save()
    clipTo(g, zone, project)
    g.globalAlpha = Math.min(1, light)
    draw(pictures.lights)
    g.restore()
  }
  view.dirty = false
}

/* ---------- size and visibility ---------- */

const viewFor = (canvas: Element) => views.find((view) => view.canvas === canvas)

const resized = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    const view = viewFor(target)
    if (!view) continue
    const sharpness = Math.min(devicePixelRatio || 1, 2.5)
    const box = target.getBoundingClientRect()
    const width = Math.max(2, Math.round(box.width * sharpness))
    const height = Math.max(2, Math.round(box.height * sharpness))
    if (view.canvas.width === width && view.canvas.height === height) continue
    view.canvas.width = view.base.width = width
    view.canvas.height = view.base.height = height
    view.dirty = true
  }
})

const onScreen = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const view = viewFor(target)
      if (view) view.visible = isIntersecting
    }
  },
  { rootMargin: '80px' },
)

views.forEach(({ canvas }) => {
  resized.observe(canvas)
  onScreen.observe(canvas)
})
