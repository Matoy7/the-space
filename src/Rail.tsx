import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from "react"
import { ChevronBackIcon, ChevronForwardIcon } from "./icons"
import { pressable } from "./ui"

/* Pointer travel before a press turns into a drag (below it, the press stays a normal click). */
const DRAG_THRESHOLD_PX = 6
/* Release momentum: how far the rail keeps going per px/ms of release speed, and the window used to measure it. */
const MOMENTUM_MS = 220
const VELOCITY_WINDOW_MS = 90

/**
 * Horizontal card rail shared by the home rows (events, regions, retreats) and the event page's related events.
 * - Touch: native swipe with snap. Trackpad / shift+wheel: native horizontal scrolling. Keyboard: the rail is a
 *   focusable list (←/→ scroll it, Tab walks the cards, which the browser scrolls into view).
 * - Mouse: press and drag anywhere to scroll, with release momentum that settles on a card edge; a drag never opens
 *   the card it started on. Cursor: grab / grabbing.
 * - md+: two dark round arrows on the rail's sides move it by up to two cards; each dims at its end (below lg, where
 *   it would sit on a card, it hides instead).
 * RTL: the first card is on the right; "next" is the left arrow and scrolls toward negative scrollLeft.
 * bleed (home, lg): the rail runs to both edges of the screen while its first card stays aligned with the page
 * column; needs an `@container` ancestor that spans the screen.
 */
export default function Rail({
  label,
  children,
  bleed = false,
  className = "",
}: {
  label: string
  children: ReactNode
  bleed?: boolean
  className?: string
}) {
  const id = useId()
  const railRef = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; left: number; moved: boolean; samples: { t: number; x: number }[] } | null>(null)
  const suppressClick = useRef(false)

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
    // Two cards when the rail shows at least three, otherwise one.
    const cards = el.clientWidth >= s * 3 ? 2 : 1
    el.scrollTo({ left: snapped(el.scrollLeft - dir * cards * s), behavior: reduceMotion() ? "auto" : "smooth" })
  }

  /* ---------- Mouse drag ---------- */
  const onPointerDown = (e: ReactPointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return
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
    const velocity = last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0 // px per ms
    const target = snapped(el.scrollLeft - velocity * MOMENTUM_MS)
    el.scrollTo({ left: target, behavior: reduceMotion() ? "auto" : "smooth" })
    // Snapping stays off until the settling scroll is done, so it can't jump mid-way.
    const restore = () => setDragging(false)
    if ("onscrollend" in el) el.addEventListener("scrollend", restore, { once: true })
    window.setTimeout(restore, 700)
  }

  const arrow = `absolute top-[calc(50%-4px)] z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink text-white shadow-[0_4px_16px_-2px_rgba(34,30,27,0.35)] transition-[opacity,background-color,transform] duration-200 hover:bg-olive-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-30 max-lg:disabled:invisible md:flex ${pressable}`
  const scrollable = !(edges.start && edges.end)

  return (
    <div className={`relative ${bleed ? "lg:mx-[calc(50%_-_50cqw)]" : ""}`}>
      <ul
        aria-label={label}
        className={`flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 lg:gap-6 [@media(pointer:fine)]:select-none ${
          bleed ? "lg:scroll-px-[calc(50cqw_-_var(--container-content)/2)] lg:px-[calc(50cqw_-_var(--container-content)/2)]" : ""
        } ${dragging ? "cursor-grabbing snap-none *:pointer-events-none" : "[@media(pointer:fine)]:cursor-grab [@media(pointer:fine)]:[&_*]:cursor-grab"} ${className}`}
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
            className={`${arrow} right-2 lg:right-6`}
            disabled={edges.start}
            onClick={() => page(-1)}
            type="button"
          >
            <ChevronBackIcon />
          </button>
          <button
            aria-controls={id}
            aria-label={`${label}: הבאים`}
            className={`${arrow} left-2 lg:left-6`}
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
