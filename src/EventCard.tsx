import { badgeLabel, eventHref, priceLabel, type SiteEvent } from "./data"
import { CalendarIcon, MapPinIcon } from "./icons"
import type { CSSProperties } from "react"
import { Photo, cardClass, cardHover } from "./ui"

/* The one event card used everywhere (carousel, events, retreats, related events), following the approved reference:
   clean photo → [date · time | price] row → title → muted location. The whole card opens the event page,
   where registration lives. The featured (carousel) card keeps its title and location over the photo. */

type CardSize = "featured" | "rail" | "list" | "row"

const sizes: Record<CardSize, { card: string; media: string; body: string; title: string; showTime: boolean }> = {
  // Compact hero: 300–360px tall by screen width below lg; 8:3 (≈2.67:1, at most 360px tall) on desktop.
  featured: {
    card: "w-full lg:shadow-raised",
    media: "h-[clamp(300px,85vw,360px)] lg:h-auto lg:max-h-[360px] lg:aspect-[8/3]",
    body: "p-4 lg:px-8 lg:py-4",
    title: "text-display lg:text-display-lg",
    showTime: true,
  },
  // The one event card of every horizontal rail (home rails, related events): fills its rail slot (Rail.tsx railItem).
  rail: { card: "w-full", media: "aspect-[3/2]", body: "p-4", title: "text-title", showTime: true },
  // Full-width card of the vertical listing pages.
  list: { card: "w-full", media: "aspect-[3/2]", body: "p-4", title: "text-title", showTime: true },
  // Horizontal full-width card (instructor profile): photo on the left, text on the right (row-reverse in RTL).
  row: { card: "w-full flex-row-reverse", media: "w-[44%] shrink-0 min-h-36", body: "p-4", title: "text-title", showTime: true },
}

/** Date (and time) with a calendar icon; nothing when the event has no valid date. */
export function EventDate({
  event,
  showTime = true,
  className = "text-meta",
}: {
  event: SiteEvent
  showTime?: boolean
  /** Text size classes. */
  className?: string
}) {
  const label = badgeLabel(event, showTime)
  if (!label) return null
  return (
    <span className={`flex min-w-0 items-center gap-2 font-medium whitespace-nowrap text-ink lg:gap-2 ${className}`}>
      <CalendarIcon className="size-[18px] shrink-0 text-primary lg:size-5" size={18} />
      <span>{label}</span>
    </span>
  )
}

/** Price pill; nothing when the event has no price. */
export function PricePill({ event, large = false }: { event: SiteEvent; large?: boolean }) {
  const label = priceLabel(event)
  if (!label) return null
  return (
    <span
      aria-label={`מחיר: ${label}`}
      className={`flex h-8 shrink-0 items-center rounded-control bg-primary-soft px-4 text-title font-bold whitespace-nowrap text-primary-ink ${large ? "lg:h-10 lg:px-4 lg:text-title lg:font-semibold" : ""}`}
    >
      {label}
    </span>
  )
}

export default function EventCard({ event, size }: { event: SiteEvent; size: CardSize }) {
  const s = sizes[size]
  const featured = size === "featured"
  // Heading level follows the page outline: featured slides and listing cards sit directly under the page's h1
  // (h2); rail and row cards sit under a section h2 (h3).
  const Heading = featured || size === "list" ? "h2" : "h3"
  // The ::after overlay makes the whole card the tap target for this link.
  const link = (
    <a className="after:absolute after:inset-0 after:content-['']" href={eventHref(event.id)}>
      {event.title}
    </a>
  )
  return (
    <article
      className={`relative flex flex-col ${cardClass} ${cardHover} ${s.card}`}
    >
      {/* overflow-hidden also stops the photo's own height from overriding the box's aspect ratio. */}
      <div className={`relative overflow-hidden bg-sand ${s.media}`}>
        <Photo
          alt=""
          // Featured: each slide anchors its own crop (imageFocus), so faces and people stay in frame.
          className={`size-full object-cover ${size === "row" ? "absolute inset-0" : ""} ${featured ? "object-(--focus-narrow) lg:object-(--focus-wide)" : ""}`}
          draggable={false}
          src={event.image}
          style={
            featured
              ? ({
                  "--focus-narrow": event.imageFocus?.narrow ?? "50% 50%",
                  "--focus-wide": event.imageFocus?.wide ?? "50% 50%",
                } as CSSProperties)
              : undefined
          }
        />
        {featured && (
          <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pt-16 pb-4 text-white lg:from-black/50 lg:via-black/15 lg:px-8 lg:pt-32 lg:pb-8 lg:[text-shadow:0_1px_16px_rgba(0,0,0,0.25)]">
            {/* Desktop: a lighter, longer fade plus a soft text shadow keep the type legible without a heavy black band. */}
            <Heading className={`font-bold ${s.title}`}>{link}</Heading>
            <p className="mt-1 flex items-center gap-1 text-meta text-white/90 lg:mt-2 lg:gap-2 lg:text-title">
              <MapPinIcon className="size-4 lg:size-5" size={16} />
              {event.location}
            </p>
          </div>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${featured ? "" : "min-h-card-body"} ${s.body}`}>
        {/* RTL: date on the right, price on the left. */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <EventDate className={featured ? "text-meta lg:text-title" : "text-meta"} event={event} showTime={s.showTime} />
          <PricePill event={event} large={featured} />
        </div>
        {!featured && (
          <>
            <Heading className={`mt-2 font-bold text-ink ${s.title}`}>{link}</Heading>
            <p className="mt-1 text-meta text-ink-muted">{event.location}</p>
          </>
        )}
      </div>
    </article>
  )
}
