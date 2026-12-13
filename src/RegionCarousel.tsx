import { useEffect, useRef, useState } from "react"
import { regionHref } from "./data"
import { discoveryRegions, regionEvents } from "./filters"
import { ChevronForwardIcon } from "./icons"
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
 * "לגלות פעילויות לפי אזור": photo cards the exact size of the event cards, in the same rail / three-column grid as
 * the other home rows; each opens that region's vertical listing ("#/region/<id>"). The round button scrolls one card on.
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
      <h2 className="px-4 text-heading font-bold text-ink" id="regions-title">
        לגלות פעילויות לפי אזור
      </h2>
      <div className="relative">
        <ul
          aria-labelledby="regions-title"
          className={cardRail}
          onScroll={update}
          ref={railRef}
        >
          {regionCards.map((r) => (
            <li className="flex shrink-0 snap-start lg:min-w-0" key={r.id}>
              {/* Same frame as the rail event card: 256px wide (grid cell on desktop), a 3:2 photo area plus the
                  card-body height; here the photo fills the whole card and the text sits in the body area. */}
              <a
                aria-label={`${r.label}: ${countLabel(r.count)}`}
                className={`relative flex w-64 flex-col overflow-hidden rounded-card border border-line/60 bg-sand text-white shadow-card lg:w-full ${pressable}`}
                href={regionHref(r.id)}
              >
                {r.image && (
                  <Photo alt="" className="absolute inset-0 size-full object-cover" draggable={false} src={r.image} />
                )}
                <span className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                <span aria-hidden="true" className="aspect-[3/2]" />
                <span className="relative flex min-h-card-body flex-col justify-end p-4">
                  <span className="text-title font-bold">{r.label}</span>
                  <span className="mt-1 text-meta text-white/90">{countLabel(r.count)}</span>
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
