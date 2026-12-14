import { regionHref } from "./data"
import { discoveryRegions, regionEvents } from "./filters"
import { ChevronForwardIcon, MapPinIcon } from "./icons"
import Rail, { railItem } from "./Rail"
import { Photo, cardClass, pressable } from "./ui"

const countLabel = (n: number) => (n === 1 ? "פעילות אחת" : `${n} פעילויות`)

/* Regions that have activities, each with its real count and a photo from one of its own activities. */
export const regionCards = discoveryRegions
  .map((r) => {
    const items = regionEvents(r.id)
    return { ...r, count: items.length, image: items[0]?.image }
  })
  .filter((r) => r.count > 0)

/**
 * Region card: the rail event card's exact build — the rail slot's width (railItem), 3:2 photo, the same body
 * (icon row 32px, title, one meta line). Opens that region's listing.
 */
export function RegionCard({ id, label, count, image }: { id: string; label: string; count: number; image?: string }) {
  return (
    // No aria-label: the visible text (count, name, "לכל הפעילויות באזור") is the link's accessible name.
    <a
      className={`relative flex w-full flex-col ${cardClass} hover:shadow-raised ${pressable}`}
      href={regionHref(id)}
    >
      <span className="relative block aspect-[3/2] overflow-hidden bg-sand">
        {image && <Photo alt="" className="size-full object-cover" draggable={false} src={image} />}
      </span>
      <span className="flex min-h-card-body flex-col p-4">
        <span className="flex h-8 items-center gap-2 text-meta font-medium text-ink">
          <MapPinIcon className="size-[18px] shrink-0 text-primary" size={18} />
          {countLabel(count)}
        </span>
        <span className="mt-2 text-title font-bold text-ink">{label}</span>
        <span className="mt-1 flex items-center gap-1 text-meta font-semibold text-accent">
          לכל הפעילויות באזור
          <ChevronForwardIcon size={16} />
        </span>
      </span>
    </a>
  )
}

/**
 * "פעילויות לפי אזור": cards built exactly like the event cards (3:2 photo on top, the same body below), in the
 * same rail as the other home rows; each opens that region's vertical listing ("#/region/<id>").
 */
export default function RegionCarousel() {
  if (regionCards.length === 0) return null

  return (
    <section aria-labelledby="regions-title" className="flex flex-col gap-4">
      {/* h-10: the same header height as the other rows (their "הצג הכל" link is 40px tall). */}
      <header className="flex h-10 items-center px-4">
        <h2 className="text-heading font-bold text-ink" id="regions-title">
          פעילויות לפי אזור
        </h2>
      </header>
      <Rail label="פעילויות לפי אזור">
        {regionCards.map((r) => (
          <li className={railItem} key={r.id}>
            <RegionCard count={r.count} id={r.id} image={r.image} label={r.label} />
          </li>
        ))}
      </Rail>
    </section>
  )
}
