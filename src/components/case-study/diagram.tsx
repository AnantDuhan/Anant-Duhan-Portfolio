import { createContext, useContext, useId, type ReactNode } from 'react'

const MarkerContext = createContext('arrow')

// An outline in the background colour, so a dashed line behind a label doesn't run through it.
const halo = 'stroke-deep stroke-[6px] [paint-order:stroke] [stroke-linejoin:round]'

/** Too wide for a phone, so it scrolls sideways there. `start` is where it opens: 0 is the left edge, 0.5 the middle. */
export function Diagram({ title, desc, viewBox, minWidth = 720, start = 0, caption, children }: {
  title: string; desc: string; viewBox: string; minWidth?: number; start?: number; caption?: ReactNode
  children: ReactNode
}) {
  const raw = useId()
  const id = `d${raw.replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <figure className="my-10">
      <div className="overflow-x-auto rounded-[14px] bg-deep p-4 sm:p-6"
        ref={box => { if (box) box.scrollLeft = (box.scrollWidth - box.clientWidth) * start }}>
        <svg viewBox={viewBox} style={{ minWidth }} className="w-full h-auto font-sans" role="img"
          aria-labelledby={`${id}-t ${id}-d`}>
          <title id={`${id}-t`}>{title}</title>
          <desc id={`${id}-d`}>{desc}</desc>
          <defs>
            <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-soft" />
            </marker>
          </defs>
          <MarkerContext.Provider value={`${id}-arrow`}>{children}</MarkerContext.Provider>
        </svg>
      </div>
      <figcaption className="mt-3 text-[16px] text-soft">
        <span className="md:hidden">Swipe to see the rest. </span>{caption}
      </figcaption>
    </figure>
  )
}

export function Box({ x, y, w, h = 64, title, sub, accent = false }: {
  x: number; y: number; w: number; h?: number; title: string; sub?: string; accent?: boolean
}) {
  const cy = y + h / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} strokeWidth={1.5}
        className={accent ? 'fill-accent/15 stroke-accent' : 'fill-ground stroke-soft/40'} />
      <text x={x + w / 2} y={sub ? cy - 4 : cy + 5} textAnchor="middle"
        className="fill-cream text-[16px] font-bold">{title}</text>
      {sub && (
        <text x={x + w / 2} y={cy + 15} textAnchor="middle"
          className="fill-soft text-[13px]">{sub}</text>
      )}
    </g>
  )
}

export function Arrow({ d, label, lx, ly, dashed = false, anchor = 'middle' }: {
  d: string; label?: string; lx?: number; ly?: number; dashed?: boolean; anchor?: 'start' | 'middle' | 'end'
}) {
  const marker = useContext(MarkerContext)
  return (
    <g>
      <path d={d} fill="none" strokeWidth={1.5} markerEnd={`url(#${marker})`}
        strokeDasharray={dashed ? '5 4' : undefined}
        className="stroke-soft/70" />
      {label && (
        <text x={lx} y={ly} textAnchor={anchor} className={`fill-soft text-[13px] ${halo}`}>{label}</text>
      )}
    </g>
  )
}

/** Sequence-diagram participant: header box plus a dashed lifeline. */
export function Lifeline({ x, label, sub, bottom, accent = false }: {
  x: number; label: string; sub?: string; bottom: number; accent?: boolean
}) {
  return (
    <g>
      <line x1={x} y1={68} x2={x} y2={bottom} strokeDasharray="4 5" strokeWidth={1}
        className="stroke-soft/40" />
      <Box x={x - 80} y={16} w={160} h={52} title={label} sub={sub} accent={accent} />
    </g>
  )
}

/** Horizontal sequence message between two lifelines. */
export function Message({ from, to, y, label, dashed = false }: {
  from: number; to: number; y: number; label: string; dashed?: boolean
}) {
  const dir = to > from ? 1 : -1
  return (
    <Arrow d={`M${from + dir * 4} ${y} L${to - dir * 6} ${y}`} dashed={dashed}
      label={label} lx={(from + to) / 2} ly={y - 7} />
  )
}

export function Note({ x, y, children }: { x: number; y: number; children: string }) {
  return <text x={x} y={y} className={`fill-accent text-[13px] font-medium ${halo}`}>{children}</text>
}
