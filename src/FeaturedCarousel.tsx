/** Home hero: crossfading featured-event slides with dots, autoplay, swipe and long-press pause. Storybook → Cards. */
import { useEffect, useRef, useState } from "react"
import type { SiteEvent } from "./data"
import EventCard from "./EventCard"

const AUTOPLAY_MS = 2500
const SWIPE_THRESHOLD_PX = 40
const LONG_PRESS_MS = 500

export function FeaturedSlide({
  active,
  event,
  index,
  total,
}: {
  active: boolean
  event: SiteEvent
  index: number
  total: number
}) {
  return (
    <div
      aria-hidden={!active}
      aria-label={`${index + 1} מתוך ${total}`}
      aria-roledescription="שקופית"
      className={`col-start-1 row-start-1 flex transition-opacity duration-[900ms] ease-in-out motion-reduce:transition-none ${
        active ? "z-[1] opacity-100" : "pointer-events-none opacity-0"
      }`}
      inert={!active}
      role="group"
    >
      <EventCard event={event} size="featured" />
    </div>
  )
}

export default function FeaturedCarousel({ slides }: { slides: SiteEvent[] }) {
  const total = slides.length
  const [active, setActive] = useState(0)
  const [interacting, setInteracting] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pageHidden, setPageHidden] = useState(() => typeof document !== "undefined" && document.hidden)
  // Bumped on every manual navigation so the autoplay timer restarts from zero.
  const [timerEpoch, setTimerEpoch] = useState(0)
  const pointerStartX = useRef<number | null>(null)
  // Set when a gesture was a swipe or a press-and-hold (pause), so the click that follows it doesn't open the event.
  const suppressClick = useRef(false)
  const pointerDownAt = useRef(0)

  useEffect(() => {
    const onVisibility = () => setPageHidden(document.hidden)
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])

  const paused = interacting || focused || pageHidden
  useEffect(() => {
    if (paused || total < 2) return
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % total), AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [active, paused, timerEpoch, total])

  const goTo = (index: number) => {
    setActive(((index % total) + total) % total)
    setTimerEpoch((n) => n + 1)
  }

  const endInteraction = (clientX: number | null) => {
    const startX = pointerStartX.current
    pointerStartX.current = null
    setInteracting(false)
    if (startX !== null && performance.now() - pointerDownAt.current > LONG_PRESS_MS) suppressClick.current = true
    if (startX === null || clientX === null) return
    const dx = clientX - startX
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX) return
    suppressClick.current = true
    // RTL: the next slide sits to the left, so swiping left (dx < 0) advances.
    goTo(dx < 0 ? active + 1 : active - 1)
  }

  return (
    <section
      aria-label="ריטריטים מומלצים"
      aria-roledescription="קרוסלה"
      className="flex flex-col gap-2 px-4"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
      // Pause for keyboard focus only; a tap also focuses the dot but should not stop autoplay.
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
    >
      <div
        aria-live={paused ? "polite" : "off"}
        className="grid touch-pan-y select-none"
        onClickCapture={(e) => {
          if (!suppressClick.current) return
          suppressClick.current = false
          e.preventDefault()
          e.stopPropagation()
        }}
        onPointerCancel={() => endInteraction(null)}
        onPointerDown={(e) => {
          suppressClick.current = false
          pointerDownAt.current = performance.now()
          pointerStartX.current = e.clientX
          setInteracting(true)
        }}
        onPointerLeave={(e) => {
          if (pointerStartX.current !== null) endInteraction(e.clientX)
        }}
        onPointerUp={(e) => endInteraction(e.clientX)}
      >
        {slides.map((slide, index) => (
          <FeaturedSlide active={index === active} event={slide} index={index} key={slide.id} total={total} />
        ))}
      </div>

      <div className={`flex items-center justify-center ${total < 2 ? "hidden" : ""}`}>
        {slides.map((slide, index) => (
          <button
            aria-current={index === active ? "true" : undefined}
            aria-label={`מעבר לשקופית ${index + 1}: ${slide.title}`}
            className="group flex h-10 items-center px-2"
            key={slide.id}
            onClick={() => goTo(index)}
            type="button"
          >
            <span
              className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none ${
                index === active ? "w-6 bg-accent" : "w-2 bg-line group-active:bg-ink-muted"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
