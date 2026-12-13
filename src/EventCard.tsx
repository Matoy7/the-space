import { badgeLabel, eventHref, priceLabel, type SiteEvent } from "./data"
import { CalendarIcon, MapPinIcon } from "./icons"
import type { CSSProperties } from "react"
import { Photo } from "./ui"

/* The one event card used everywhere (carousel, events, retreats, related events), following the approved reference:
   clean photo → [date · time | price] row → title → muted location. The whole card opens the event page,
   where registration lives. The featured (carousel) card keeps its title and location over the photo. */

type CardSize = "featured" | "rail" | "wide" | "compact" | "list" | "row"

const sizes: Record<CardSize, { card: string; media: string; body: string; title: string; showTime: boolean }> = {
  // Compact hero: 300–360px tall by screen width below lg; 8:3 (≈2.67:1, at most 360px tall) on desktop.
  featured: {
    card: "w-full lg:shadow-[0_2px_4px_rgba(45,38,30,0.04),0_16px_40px_-16px_rgba(45,38,30,0.2)]",
    media: "h-[clamp(300px,85vw,360px)] lg:h-auto lg:max-h-[360px] lg:aspect-[8/3]",
    body: "p-5 lg:px-8 lg:py-4",
    title: "text-display lg:text-display-lg",
    showTime: true,
  },
  rail: { card: "w-60 shrink-0 snap-start lg:w-auto", media: "aspect-[3/2]", body: "p-4", title: "text-title", showTime: true },
  wide: {
    card: "w-[82vw] max-w-[340px] shrink-0 snap-start lg:w-full lg:max-w-none",
    media: "aspect-[3/2]",
    body: "p-4",
    title: "text-title",
    showTime: true,
  },
  // Full-width card of the vertical listing pages.
  list: { card: "w-full", media: "aspect-[3/2]", body: "p-4", title: "text-title", showTime: true },
  // 160px cards: no time, so the date and price fit on one row.
  compact: { card: "w-40 shrink-0 snap-start lg:w-auto", media: "aspect-[3/2]", body: "p-3", title: "text-body", showTime: false },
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
    <span className={`flex min-w-0 items-center gap-2 font-medium whitespace-nowrap text-ink lg:gap-2.5 ${className}`}>
      <CalendarIcon className="size-[18px] shrink-0 text-olive lg:size-5" size={18} />
      <span>{label}</span>
    </span>
  )
}

/** Price pill; nothing when the event has no price. */
export function PricePill({ event, compact = false, large = false }: { event: SiteEvent; compact?: boolean; large?: boolean }) {
  const label = priceLabel(event)
  if (!label) return null
  return (
    <span
      aria-label={`מחיר: ${label}`}
      className={`flex h-8 shrink-0 items-center rounded-xl bg-olive-soft font-bold whitespace-nowrap text-olive-ink ${
        compact ? "px-2 text-body" : "px-3 text-title"
      } ${large ? "lg:h-10 lg:px-3.5 lg:text-title lg:font-semibold" : ""}`}
    >
      {label}
    </span>
  )
}

export default function EventCard({ event, size }: { event: SiteEvent; size: CardSize }) {
  const s = sizes[size]
  const featured = size === "featured"
  // The ::after overlay makes the whole card the tap target for this link.
  const link = (
    <a className="after:absolute after:inset-0 after:content-['']" href={eventHref(event.id)}>
      {event.title}
    </a>
  )
  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-card border border-line/60 bg-surface shadow-card transition-shadow duration-200 hover:shadow-[0_8px_24px_-8px_rgba(45,38,30,0.18)] ${s.card}`}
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
          <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-black/35 to-transparent px-5 pt-16 pb-4 text-white lg:from-black/50 lg:via-black/15 lg:px-10 lg:pt-32 lg:pb-8 lg:[text-shadow:0_1px_16px_rgba(0,0,0,0.25)]">
            {/* Desktop: a lighter, longer fade plus a soft text shadow keep the type legible without a heavy black band. */}
            <h3 className={`font-bold ${s.title}`}>{link}</h3>
            <p className="mt-1 flex items-center gap-1 text-meta text-white/90 lg:mt-1.5 lg:gap-2 lg:text-title">
              <MapPinIcon className="size-4 lg:size-5" size={16} />
              {event.location}
            </p>
          </div>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${s.body}`}>
        {/* RTL: date on the right, price on the left. */}
        <div className={`flex flex-wrap items-center justify-between ${size === "compact" ? "gap-1" : "gap-2"}`}>
          <EventDate className={featured ? "text-meta lg:text-title" : "text-meta"} event={event} showTime={s.showTime} />
          <PricePill compact={size === "compact" || size === "row"} event={event} large={featured} />
        </div>
        {!featured && (
          <>
            <h3 className={`mt-3 font-bold text-ink ${s.title}`}>{link}</h3>
            <p className="mt-1 text-meta text-ink-muted">{event.location}</p>
          </>
        )}
      </div>
    </article>
  )
}
