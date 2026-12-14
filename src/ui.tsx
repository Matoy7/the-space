import type { ImgHTMLAttributes, ReactNode } from "react"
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

/* ==========================================================================================================
 * Shared controls. Every button, icon button, chip, tag, field and text link on the site takes its classes from
 * here, so sizes, colours and hover / focus / active / disabled states are defined once (see DESIGN_SYSTEM.md).
 * They are class helpers rather than components because the same look is used on <a>, <button> and <label>.
 * Focus: the global :focus-visible ring (2px accent, index.css) applies to all of them.
 * ======================================================================================================== */

/** Press feedback shared by every tappable control. */
export const pressable = "transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:scale-[0.97]"

const disabledState = "disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"

type ButtonVariant = "primary" | "secondary"
type ButtonSize = "md" | "sm"

const buttonVariants: Record<ButtonVariant, string> = {
  // Olive: the action of the page (register, send, apply, show results). One per view.
  primary: "bg-primary text-white hover:bg-primary-pressed active:bg-primary-pressed",
  // Control fill: supporting actions (load more, clear, see all of a host's events).
  secondary: "bg-control text-ink hover:bg-sand active:bg-sand",
}
const buttonSizes: Record<ButtonSize, string> = {
  md: "h-12 px-6 text-body", // 48px
  sm: "h-10 px-4 text-meta", // 40px
}

/** Pill button. md 48px / sm 40px; primary (olive) or secondary (control fill). */
export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = "") {
  return `inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap ${buttonSizes[size]} ${buttonVariants[variant]} ${pressable} ${disabledState} ${extra}`
}

type IconButtonVariant = "soft" | "ghost" | "bar" | "photo"
const iconButtonVariants: Record<IconButtonVariant, string> = {
  soft: "bg-control text-ink hover:bg-sand active:bg-sand", // on page, card and sheet backgrounds
  ghost: "text-ink hover:bg-sand active:bg-sand", // quiet: back arrows, secondary header actions
  bar: "bg-sand text-ink hover:bg-line active:bg-line", // on the header bar (which is itself control-coloured)
  photo: "bg-surface/90 text-ink shadow-card backdrop-blur-sm hover:bg-surface active:bg-surface", // over photos
}

/** Round 44px icon button (the minimum touch target). Give it an aria-label. */
export function iconButtonClass(variant: IconButtonVariant = "soft", extra = "") {
  return `inline-flex size-11 shrink-0 items-center justify-center rounded-control ${iconButtonVariants[variant]} ${pressable} ${disabledState} ${extra}`
}

/** Selectable chip (filters, expertise, regions): 40px, selected = primary. Use with aria-checked / aria-pressed. */
export function chipClass(selected: boolean, extra = "") {
  return `inline-flex h-10 shrink-0 items-center rounded-control border px-4 text-meta font-medium whitespace-nowrap ${pressable} ${
    selected ? "border-primary bg-primary text-white" : "border-transparent bg-control text-ink hover:bg-sand active:bg-sand"
  } ${extra}`
}

/** Static tag / badge (not interactive): 32px. */
export const tagClass = "inline-flex h-8 shrink-0 items-center rounded-control bg-control px-4 text-meta font-medium text-ink"

/** Accent text action ("הצג הכל", "להמשך קריאה", "פתיחה במפות"): 40px tall touch area, padding pulled into the edge. */
export const textLinkClass = `inline-flex h-10 shrink-0 items-center gap-1 rounded-control px-2 text-meta font-semibold text-accent hover:bg-control active:bg-sand ${pressable}`

/** Text field / textarea: 48px, surface fill, 1px line border; invalid → danger border. */
export function fieldClass(invalid = false, extra = "") {
  return `block ${fieldSurface} ${invalid ? "border-danger" : "border-line"} ${extra}`
}
/** The field's box without its display, for wrappers that hold an input plus an icon (search). */
export const fieldSurface =
  "w-full min-w-0 rounded-card border bg-surface px-4 text-body text-ink transition-colors placeholder:text-ink-subtle hover:border-ink-subtle disabled:opacity-50"
/** Label above a field. */
export const fieldLabelClass = "mb-2 block text-meta font-semibold text-ink"
/** Error message under a field. */
export const fieldErrorClass = "mt-1 text-meta text-danger"

/** Card shell: every card on the site (events, regions, instructors, join steps). Interactive cards add cardHover. */
export const cardClass = "overflow-hidden rounded-card border border-line/60 bg-surface shadow-card"
export const cardHover = "transition-shadow duration-200 hover:shadow-raised"

/**
 * Page hero (join, instructors): a 176px / 256px (lg) photo block with the page title on a right-hand shade.
 * `photo` is the <Photo>/<img> filling it (absolute inset-0), so a page can crop its own picture.
 */
export function PageHero({ title, subtitle, photo }: { title: string; subtitle: string; photo: ReactNode }) {
  return (
    <section className="relative mx-4 h-44 overflow-hidden rounded-card bg-sand shadow-card lg:h-64">
      {photo}
      {/* RTL: the text sits on the right, so the shade runs from the right edge. */}
      <div className="absolute inset-0 bg-gradient-to-l from-black/60 via-black/30 to-transparent" />
      <div className="relative flex h-full max-w-[68%] flex-col justify-center px-6 text-white">
        <h1 className="text-display font-bold lg:text-display-lg">{title}</h1>
        <p className="mt-1 text-body text-white/90">{subtitle}</p>
      </div>
    </section>
  )
}

/** Short confirmation (e.g. "הקישור הועתק"): dark pill announced to screen readers. Position it where it's used. */
export function Toast({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`w-fit rounded-control bg-ink px-4 py-2 text-meta text-white ${className}`} role="status">
      {children}
    </p>
  )
}

/** Empty / no-results block, with an optional supporting action. */
export function EmptyState({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-card bg-subtle px-4 py-8 text-center">
      <p className="text-body text-ink-muted">{text}</p>
      {action}
    </div>
  )
}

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
      <a className={`-me-2 ${textLinkClass}`} href={actionHref}>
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
 * Registration action for a specific event: the primary button (olive).
 * - open: link to the event's own registration URL (new tab)
 * - closed / full / unavailable (no registration data yet): disabled, with the status as its label
 * Used in the event page's bottom bar (cards open the event page instead of registering directly).
 */
export function RegisterButton({ event, className = "" }: { event: SiteEvent; className?: string }) {
  const state = registrationState(event)
  const label = registrationLabels[state]
  const base = buttonClass("primary", "md", `w-46 ${className}`)
  if (state === "open") {
    return (
      <a
        aria-label={`להרשמה: ${event.title}`}
        className={base}
        href={event.registrationUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        {label}
      </a>
    )
  }
  return (
    <button aria-label={`${label}: ${event.title}`} className={base} disabled type="button">
      {label}
    </button>
  )
}
