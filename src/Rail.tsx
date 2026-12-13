import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from "react"
import { ChevronBackIcon, ChevronForwardIcon } from "./icons"
import { pressable } from "./ui"

/* Pointer travel before a press turns into a drag (below it, the press stays a normal click). */
const DRAG_THRESHOLD_PX = 6
/* Release momentum: the rail glides on at the release speed and slows by FRICTION per 16ms frame until it stops;
   the speed is measured over the last VELOCITY_WINDOW_MS of the drag. */
const FRICTION = 0.94
const MIN_SPEED = 0.02 // px per ms
const VELOCITY_WINDOW_MS = 90

/** Each card's slot in a rail: 256px on phones; two per view on tablets, three from lg (gap 16px, 24px from lg). */
export const railItem = "flex w-64 shrink-0 snap-start md:w-[calc((100%_-_1rem)/2)] lg:w-[calc((100%_-_3rem)/3)]"

/**
 * Horizontal card rail shared by the home rows (events, regions, retreats) and the event page's related events.
 * - Touch: native swipe (with snap on phones). Trackpad / shift+wheel: native horizontal scrolling. Keyboard: the rail is a
 *   focusable list (←/→ scroll it, Tab walks the cards, which the browser scrolls into view).
 * - Mouse: press and drag anywhere; the rail follows the pointer 1:1 and, on release, glides on and slows down
 *   smoothly wherever it is — no jumping to a card edge (from md the rail has no snap points). A drag never opens
 *   the card it started on. Cursor: grab / grabbing.
 * - md+: two dark round arrows on the rail's sides move it by one view (two or three cards); each dims at its end (below
 *   lg, where it would sit on a card, it hides instead).
 * - Width: the rail stays inside its column.  Phones: 256px cards with the next one peeking in. md+: only
 *   whole cards per view — two on tablets, three from lg (railItem) — so no card is cut at the edges.
 * RTL: the first card is on the right; "next" is the left arrow and scrolls toward negative scrollLeft.
 */
export default function Rail({
  label,
  children,
  className = "",
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  const id = useId()
  const railRef = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; left: number; moved: boolean; samples: { t: number; x: number }[] } | null>(null)
  const suppressClick = useRef(false)
  const glideFrame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(glideFrame.current), [])

  const update = useCallback(() => {
    const el = railRef.current
    if (!el) return
    // RTL: scrollLeft runs from 0 (start, rightmost) to negative values.
    const travelled = Math.abs(el.scrollLeft)
    const max = el.scrollWidth - el.clientWidth
    setEdges({ start: travelled <= 1, end: travelled >= max - 1 })
  }, [])

  useEffect(() => {
    const el = railRef.current
    if (!el) return
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [update])

  /* Distance between two neighbouring cards (card width + gap). */
  const step = () => {
    const items = railRef.current?.children
    if (!items || items.length < 2) return items?.[0]?.getBoundingClientRect().width ?? 0
    return Math.abs(items[0].getBoundingClientRect().left - items[1].getBoundingClientRect().left)
  }

  /* scrollLeft that puts the card nearest to `target` flush with the rail's start (right) padding edge. */
  const snapped = (target: number) => {
    const el = railRef.current!
    const start = el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).paddingRight)
    const max = el.scrollWidth - el.clientWidth
    let best = target
    let bestDist = Infinity
    for (const item of el.children) {
      const left = el.scrollLeft + (item.getBoundingClientRect().right - start)
      const dist = Math.abs(left - target)
      if (dist < bestDist) {
        best = left
        bestDist = dist
      }
    }
    return Math.min(0, Math.max(-max, best))
  }

  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const page = (dir: 1 | -1) => {
    const el = railRef.current
    if (!el) return
    const s = step()
    // One view: as many whole cards as the rail shows (two on tablets, three from lg, one on phones).
    const cs = getComputedStyle(el)
    const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + parseFloat(cs.columnGap || "0")
    const cards = Math.max(1, Math.floor((inner + 1) / s))
    el.scrollTo({ left: snapped(el.scrollLeft - dir * cards * s), behavior: reduceMotion() ? "auto" : "smooth" })
  }

  /* ---------- Mouse drag ---------- */
  const onPointerDown = (e: ReactPointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return
    // Grabbing a gliding rail stops it where it is.
    cancelAnimationFrame(glideFrame.current)
    glideFrame.current = 0
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false, samples: [{ t: e.timeStamp, x: e.clientX }] }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLUListElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD_PX) return
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
      setDragging(true)
    }
    e.currentTarget.scrollLeft = d.left - dx
    d.samples.push({ t: e.timeStamp, x: e.clientX })
    while (d.samples.length > 2 && e.timeStamp - d.samples[0].t > VELOCITY_WINDOW_MS) d.samples.shift()
  }

  const endDrag = (e: ReactPointerEvent<HTMLUListElement>) => {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    const el = e.currentTarget
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    // The click that follows this release must not open the card under the pointer.
    suppressClick.current = true
    window.setTimeout(() => (suppressClick.current = false), 0)
    const first = d.samples[0]
    const last = d.samples[d.samples.length - 1]
    // A pause before letting go means no glide.
    let velocity = last.t > first.t && e.timeStamp - last.t < 60 ? (last.x - first.x) / (last.t - first.t) : 0 // px per ms
    let prev = performance.now()
    // Position kept as a float: scrollLeft rounds to device pixels, which would stall the slow end of the glide.
    let pos = el.scrollLeft
    const max = el.scrollWidth - el.clientWidth
    const glide = (now: number) => {
      const dt = Math.min(48, now - prev)
      prev = now
      // RTL: scrollLeft runs from 0 to -max.
      pos = Math.min(0, Math.max(-max, pos - velocity * dt))
      el.scrollLeft = pos
      velocity *= Math.pow(FRICTION, dt / 16)
      // Stop when slow enough or when an end of the rail is reached.
      const atEnd = pos === 0 || pos === -max
      if (Math.abs(velocity) > MIN_SPEED && !atEnd) glideFrame.current = requestAnimationFrame(glide)
      else {
        glideFrame.current = 0
        setDragging(false)
      }
    }
    if (reduceMotion() || Math.abs(velocity) <= MIN_SPEED) setDragging(false)
    else glideFrame.current = requestAnimationFrame(glide)
  }

  const arrow = `absolute top-[calc(50%-4px)] z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-control bg-ink text-white shadow-raised transition-[opacity,background-color,transform] duration-200 hover:bg-primary-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-30 max-lg:disabled:invisible md:flex ${pressable}`
  const scrollable = !(edges.start && edges.end)

  return (
    // isolate: the arrows' z-index stays inside the rail, so they can never paint over the sticky header.
    <div className="relative isolate">
      <ul
        aria-label={label}
        className={`flex snap-x snap-mandatory gap-4 md:snap-none overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 lg:gap-6 [@media(pointer:fine)]:select-none ${dragging ? "cursor-grabbing snap-none *:pointer-events-none" : "[@media(pointer:fine)]:cursor-grab [@media(pointer:fine)]:[&_*]:cursor-grab"} ${className}`}
        id={id}
        onClickCapture={(e) => {
          if (!suppressClick.current) return
          e.preventDefault()
          e.stopPropagation()
          suppressClick.current = false
        }}
        onDragStart={(e) => e.preventDefault()}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerCancel={endDrag}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onScroll={update}
        ref={railRef}
        tabIndex={0}
      >
        {children}
      </ul>
      {scrollable && (
        <>
          {/* RTL: the right arrow goes back toward the first card, the left arrow on to the next ones. */}
          <button
            aria-controls={id}
            aria-label={`${label}: הקודמים`}
            className={`${arrow} right-2 lg:-right-1.5`}
            disabled={edges.start}
            onClick={() => page(-1)}
            type="button"
          >
            <ChevronBackIcon />
          </button>
          <button
            aria-controls={id}
            aria-label={`${label}: הבאים`}
            className={`${arrow} left-2 lg:-left-1.5`}
            disabled={edges.end}
            onClick={() => page(1)}
            type="button"
          >
            <ChevronForwardIcon />
          </button>
        </>
      )}
    </div>
  )
}
