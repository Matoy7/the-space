import { useEffect, useRef, useState } from "react"
import { regionHref } from "./data"
import { discoveryRegions, regionEvents } from "./filters"
import { ChevronForwardIcon, MapPinIcon } from "./icons"
import { Photo, cardRail, pressable } from "./ui"

const countLabel = (n: number) => (n === 1 ? "פעילות אחת" : `${n} פעילויות`)

/* Regions that have activities, each with its real count and a photo from one of its own activities. */
const regionCards = discoveryRegions
  .map((r) => {
    const items = regionEvents(r.id)
    return { ...r, count: items.length, image: items[0]?.image }
  })
  .filter((r) => r.count > 0)

/**
 * "לגלות פעילויות לפי אזור": cards built exactly like the event cards (3:2 photo on top, the same body below), in the
 * same rail / three-column grid as the other home rows; each opens that region's vertical listing ("#/region/<id>"). The round button scrolls one card on.
 */
export default function RegionCarousel() {
  const railRef = useRef<HTMLUListElement>(null)
  const [atEnd, setAtEnd] = useState(false)

  const update = () => {
    const el = railRef.current
    if (!el) return
    // RTL: scrollLeft runs from 0 to negative values.
    setAtEnd(Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 1)
  }
  useEffect(() => {
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  const next = () => {
    const el = railRef.current
    const card = el?.querySelector("li")
    if (!el || !card) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ left: -(card.getBoundingClientRect().width + 16), behavior: reduce ? "auto" : "smooth" })
  }

  if (regionCards.length === 0) return null

  return (
    <section aria-labelledby="regions-title" className="flex flex-col gap-4">
      {/* h-10: the same header height as the other rows (their "הצג הכל" link is 40px tall). */}
      <header className="flex h-10 items-center px-4">
        <h2 className="text-heading font-bold text-ink" id="regions-title">
          לגלות פעילויות לפי אזור
        </h2>
      </header>
      <div className="relative">
        <ul
          aria-labelledby="regions-title"
          className={cardRail}
          onScroll={update}
          ref={railRef}
        >
          {regionCards.map((r) => (
            <li className="flex shrink-0 snap-start lg:min-w-0" key={r.id}>
              {/* The rail event card's exact build: 256px wide (grid cell on desktop), 3:2 photo, the same body —
                  icon row (32px), title, one meta line. */}
              <a
                aria-label={`${r.label}: ${countLabel(r.count)}`}
                className={`relative flex w-64 flex-col overflow-hidden rounded-card border border-line/60 bg-surface shadow-card transition-shadow duration-200 hover:shadow-[0_8px_24px_-8px_rgba(45,38,30,0.18)] lg:w-full ${pressable}`}
                href={regionHref(r.id)}
              >
                <span className="relative block aspect-[3/2] overflow-hidden bg-sand">
                  {r.image && <Photo alt="" className="size-full object-cover" draggable={false} src={r.image} />}
                </span>
                <span className="flex min-h-card-body flex-col p-4">
                  <span className="flex h-8 items-center gap-2 text-meta font-medium text-ink">
                    <MapPinIcon className="size-[18px] shrink-0 text-olive" size={18} />
                    {countLabel(r.count)}
                  </span>
                  <span className="mt-2 text-title font-bold text-ink">{r.label}</span>
                  <span className="mt-1 flex items-center gap-1 text-meta font-semibold text-accent">
                    לכל הפעילויות באזור
                    <ChevronForwardIcon size={16} />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        {!atEnd && (
          <button
            aria-label="אזורים נוספים"
            className={`absolute end-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-ink shadow-card active:bg-sand ${pressable}`}
            onClick={next}
            type="button"
          >
            <ChevronForwardIcon />
          </button>
        )}
      </div>
    </section>
  )
}
