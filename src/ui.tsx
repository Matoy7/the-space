import type { ImgHTMLAttributes } from "react"
import { largeImage, type SiteEvent } from "./data"
import { ChevronForwardIcon } from "./icons"

/** An <img> that switches to the photo's large version (when one exists) from 1024px; phones load the small file. */
export function Photo({ src, alt = "", ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const large = largeImage(src)
  return (
    // display: contents keeps the <img> laid out exactly as if <picture> weren't there.
    <picture className="contents">
      {large && <source media="(min-width: 1024px)" srcSet={large} />}
      <img alt={alt} src={src} {...rest} />
    </picture>
  )
}

/* Horizontal card rail (events, retreats, regions): native RTL scrolling with snap; the next card peeks in.
   Desktop (lg): the same cards in a three-column grid. */
export const cardRail =
  "flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-2 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:pb-0"

export const pressable = "transition-[background-color,transform] duration-150 active:scale-[0.97]"

/** Section title with a trailing "show all" link to the section's full listing. */
export function SectionHeader({
  title,
  actionHref,
  actionLabel = "הצג הכל",
  className = "px-4",
  id,
}: {
  title: string
  actionHref: string
  actionLabel?: string
  className?: string
  /** For aria-labelledby on the enclosing section. */
  id?: string
}) {
  return (
    <header className={`flex items-center justify-between gap-4 ${className}`}>
      <h2 className="text-heading font-bold text-ink" id={id}>
        {title}
      </h2>
      <a
        className="-me-2 inline-flex h-10 shrink-0 items-center gap-1 rounded-control px-2 text-meta font-semibold text-accent transition-colors active:bg-sand"
        href={actionHref}
      >
        {actionLabel}
        <ChevronForwardIcon size={16} />
      </a>
    </header>
  )
}

/* ---------- Registration ---------- */

type RegistrationState = "open" | "closed" | "full" | "unavailable"

/** The one place that decides how an event can be registered for. */
export function registrationState(event: SiteEvent): RegistrationState {
  if (event.registrationStatus) return event.registrationStatus
  return event.registrationUrl ? "open" : "unavailable"
}

const registrationLabels: Record<RegistrationState, string> = {
  open: "להרשמה",
  closed: "ההרשמה סגורה",
  full: "אזלו המקומות",
  unavailable: "הרשמה בקרוב",
}

/**
 * Registration action for a specific event, in the olive treatment of the card reference.
 * - open: link to the event's own registration URL (new tab)
 * - closed / full / unavailable (no registration data yet): disabled, with the status as its label
 * Used in the event page's bottom bar (cards open the event page instead of registering directly).
 */
export function RegisterButton({ event, className = "" }: { event: SiteEvent; className?: string }) {
  const state = registrationState(event)
  const label = registrationLabels[state]
  const base = `inline-flex h-12 w-46 shrink-0 items-center justify-center rounded-control bg-olive text-body font-semibold whitespace-nowrap text-white ${className}`
  if (state === "open") {
    return (
      <a
        aria-label={`להרשמה: ${event.title}`}
        className={`${base} active:bg-olive-pressed ${pressable}`}
        href={event.registrationUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        {label}
      </a>
    )
  }
  return (
    <button aria-label={`${label}: ${event.title}`} className={`${base} cursor-not-allowed`} disabled type="button">
      {label}
    </button>
  )
}
