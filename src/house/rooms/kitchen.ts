// The kitchen: the lever pops real toasts from toastcraft, a new design each time.

import type { DesignName } from 'toastcraft'
import { lit } from '../color'
import { byId } from '../dom'
import { mix } from '../math'
import type { Stage } from '../stage'
import { toast } from '../toasts'

const DESIGNS: DesignName[] = [
  'brutalist', 'glass', 'terminal', 'paper', 'neon', 'editorial', 'island', 'pastel',
  'stripe', 'classic', 'gradient', 'neumorphic', 'material', 'outline', 'minimal',
]
const TOASTER = { x: 0.63078, y: 0.52913, width: 0.0563 }

let served = 0
let pushedAt = -Infinity

function pushLever() {
  if (performance.now() - pushedAt < 900) return
  pushedAt = performance.now()
  const design = DESIGNS[served++ % DESIGNS.length]
  setTimeout(() => {
    toast.success('Toast is ready', { design, description: `This one is called ${design}.`, duration: 4200 })
    byId('toast-say').textContent = `Served ${served}. That one was ${design}, one of ${DESIGNS.length} designs.`
  }, 520)
}
byId('toast').addEventListener('click', pushLever)
byId('toaster-view').addEventListener('click', pushLever)

/** How far the bread stands out of the slots: down with the lever, up past the top, settle, then sink back. */
function breadHeight(time: number) {
  const rest = 0.2
  const s = (time - pushedAt) / 1000
  if (s < 0 || s > 3.2) return rest
  if (s < 0.45) return mix(rest, -0.05, s / 0.45)
  if (s < 0.75) return mix(-0.05, 1.25, Math.sin((((s - 0.45) / 0.3) * Math.PI) / 2))
  if (s < 1.05) return mix(1.25, 0.72, (1 - Math.cos(((s - 0.75) / 0.3) * Math.PI)) / 2)
  return s < 2.4 ? 0.72 : mix(0.72, rest, (s - 2.4) / 0.8)
}

export function drawBread({ g, time, width, x, y, scale, shows, brightness }: Stage) {
  if (!shows('kitchen')) return
  const light = brightness('kitchen')
  const sliceWidth = TOASTER.width * 0.6 * scale
  const sliceHeight = sliceWidth * 0.82
  const slot = y(TOASTER.y) + sliceHeight * 0.03
  const height = breadHeight(time)

  g.save()
  g.beginPath()
  g.rect(0, 0, width, slot)
  g.clip()
  const slices = [
    { shiftX: 0.07, shiftY: -0.05, shade: 0.82 }, // the one behind
    { shiftX: -0.02, shiftY: 0, shade: 1 },
  ]
  for (const { shiftX, shiftY, shade } of slices) {
    const left = x(TOASTER.x) - sliceWidth / 2 + sliceWidth * shiftX
    const top = slot - sliceHeight * height + sliceHeight * shiftY
    g.fillStyle = lit('#A5612B', light * shade)
    fillSlice(g, left, top, sliceWidth, sliceHeight, 0)
    g.fillStyle = lit('#EBB566', light * shade)
    fillSlice(g, left, top, sliceWidth, sliceHeight, sliceWidth * 0.055)
  }
  g.restore()
}

/** One slice of bread. `crust` moves the outline in from the edge. */
function fillSlice(g: CanvasRenderingContext2D, left: number, top: number, w: number, h: number, crust: number) {
  g.beginPath()
  g.moveTo(left + crust, top + h * 1.4)
  g.lineTo(left + crust, top + h * 0.34)
  g.bezierCurveTo(left - w * 0.06 + crust, top + h * 0.02 + crust, left + w * 0.2, top + crust, left + w * 0.5, top + crust)
  g.bezierCurveTo(left + w * 0.8, top + crust, left + w * 1.06 - crust, top + h * 0.02 + crust, left + w - crust, top + h * 0.34)
  g.lineTo(left + w - crust, top + h * 1.4)
  g.fill()
}
