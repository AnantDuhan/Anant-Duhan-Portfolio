import { context2d } from './dom'
import type { Room } from './geometry'
import { level } from './lights'
import { clamp } from './math'
import { night } from './night'
import { darkness } from './power'
import { projection, showsRoom, type View } from './view'

/** What a room needs to draw its moving parts on one view. */
export interface Stage {
  g: CanvasRenderingContext2D
  view: View['name']
  time: number
  width: number
  height: number
  /** Picture position to canvas pixels. */
  x: (position: number) => number
  y: (position: number) => number
  /** Canvas pixels for the full width of the picture. Moving parts are sized with it. */
  scale: number
  /** The top edge of the picture on show. */
  top: number
  shows: (room: Room) => boolean
  /** How much light falls on something in a room, from lamps, moon and sun. */
  brightness: (room: Room) => number
}

export function stageFor(view: View, time: number): Stage {
  const { x, y, scaleX } = projection(view)
  return {
    g: context2d(view.canvas),
    view: view.name,
    time,
    width: view.canvas.width,
    height: view.canvas.height,
    x,
    y,
    scale: scaleX,
    top: view.crop[1],
    shows: (room) => showsRoom(view, room),
    brightness: (room) =>
      clamp(0.16 * (1 - darkness.now) + 0.84 * level[room] * view.open[room] + 0.5 * night.sun, 0.08, 1),
  }
}
