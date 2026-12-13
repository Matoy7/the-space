import { useEffect, useRef, useState } from "react"

/* Scroll travel in one direction before the header reacts — small jitters and direction wobbles are ignored. */
const THRESHOLD_PX = 8

/**
 * Smart sticky header: hidden while the page scrolls down, revealed as soon as it scrolls up, always shown near the
 * top. Returns `hidden` plus a ref for the header element (its height decides where "near the top" ends).
 * - One passive scroll listener, read once per animation frame; removed on unmount.
 * - Direction is accumulated, so the header flips only after THRESHOLD_PX of consistent travel (no flicker).
 * - Over-scroll (iOS rubber-band above the top or past the bottom) is ignored.
 * - Focus moving into the header (keyboard navigation) reveals it.
 */
export function useSmartHeader<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [hidden, setHidden] = useState(false)
  const hiddenRef = useRef(false)
  const set = (next: boolean) => {
    if (next === hiddenRef.current) return
    hiddenRef.current = next
    setHidden(next)
  }

  useEffect(() => {
    let lastY = Math.max(0, window.scrollY)
    let travel = 0 // signed distance in the current direction
    let frame = 0

    const update = () => {
      frame = 0
      const maxY = document.documentElement.scrollHeight - window.innerHeight
      const y = window.scrollY
      if (y < 0 || y > maxY) return // rubber-band over-scroll
      const headerHeight = ref.current?.offsetHeight ?? 0
      const delta = y - lastY
      lastY = y
      // Near the top: the header's original place on the page.
      if (y <= headerHeight) {
        travel = 0
        set(false)
        return
      }
      if (delta === 0) return
      // Restart the count when the direction changes.
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta
      if (travel > THRESHOLD_PX) set(true)
      else if (travel < -THRESHOLD_PX) set(false)
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    // A route change jumps to the top: show the header straight away.
    const onHash = () => {
      travel = 0
      set(false)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("hashchange", onHash)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("hashchange", onHash)
      cancelAnimationFrame(frame)
    }
    // `set` only touches refs and a state setter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { ref, hidden, reveal: () => set(false) }
}

/** Classes for the header element: sticky, slides out upward when hidden (transform only — no layout shift). */
export const smartHeaderClass = (hidden: boolean) =>
  `sticky top-0 z-40 transition-transform duration-[220ms] ease-out will-change-transform motion-reduce:transition-none ${
    hidden ? "-translate-y-full" : "translate-y-0"
  }`
