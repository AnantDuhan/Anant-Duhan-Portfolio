import { createToaster, registerDesign, type ToastOptions } from 'toastcraft'
import { allDesigns } from 'toastcraft/designs'
import { reducedMotion } from './dom'

registerDesign(
  'house',
  `& {
    --tc-bg: #fff1dc;
    --tc-fg: #24121a;
    --tc-muted: #5b343a;
    border: 0;
    border-radius: 12px;
    box-shadow: 0 12px 34px rgba(0, 0, 0, 0.45);
    font-family: Mukta, system-ui, sans-serif;
    font-size: 16px;
  }`,
)

export const toast = createToaster({
  designs: allDesigns,
  design: 'house',
  theme: 'light',
  position: 'bottom-center',
  offset: { x: 16, y: 92 }, // clear of the dock in the corner
  duration: 5200,
  maxVisible: 2,
  animation: reducedMotion.matches ? 'none' : 'slide',
})

/** A short message in the page's own style. */
export function note(title: string, description: string, options: ToastOptions = {}) {
  toast(title, { description, type: 'info', icon: false, ...options })
}
