import Rail, { railItem } from "./Rail"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { badgeLabel, hostHref, listingHref, priceLabel, relatedEvents, sharePath, splitLocation, type Host, type SiteEvent } from "./data"
import { formatEventDates } from "./dates"
import { CalendarIcon, ChevronBackIcon, ChevronForwardIcon, MapPinIcon, ShareIcon, TagIcon } from "./icons"
import EventCard from "./EventCard"
import { Photo, RegisterButton, SectionHeader, pressable } from "./ui"

/* Composition follows the approved reference (390px): 183px of photo above a sheet with 24px rounded corners,
   ~58px detail rows with 40px icon circles, a small-card rail, and a fixed registration bar. The reference is laid
   out left-to-right; rows, section headers and the bar are mirrored here so Hebrew reads from the right. */

const heroControl = `flex size-10 items-center justify-center rounded-control bg-white/90 text-ink shadow-sm backdrop-blur-sm active:bg-white ${pressable}`

function DetailRow({ icon, primary, secondary, action }: { icon: ReactNode; primary: string; secondary?: string; action?: ReactNode }) {
  return (
    <li className="flex min-h-[58px] items-center gap-4 py-2">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-header-control text-ink">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-title font-bold text-ink">{primary}</span>
        {secondary && <span className="text-meta text-ink-muted">{secondary}</span>}
      </span>
      {action}
    </li>
  )
}

/** Short summary clamped to three lines; "להמשך קריאה" appears only when the text is actually cut off. */
function About({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(false)
  const ref = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || expanded) return
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, expanded])

  return (
    <section className="border-t border-ink/10 py-6">
      <h2 className="text-heading font-bold text-ink">על האירוע</h2>
      <p className={`mt-2 text-body text-ink ${expanded ? "" : "line-clamp-3"}`} id="event-about" ref={ref}>
        {text}
      </p>
      {(overflows || expanded) && (
        <button
          aria-controls="event-about"
          aria-expanded={expanded}
          className="-ms-2 mt-1 inline-flex h-10 items-center gap-1 rounded-control px-2 text-meta font-semibold text-accent active:bg-sand"
          onClick={() => setExpanded((v) => !v)}
          type="button"
        >
          {expanded ? "הצגת פחות" : "להמשך קריאה"}
          <ChevronForwardIcon size={16} />
        </button>
      )}
    </section>
  )
}

function HostRow({ host }: { host: Host }) {
  return (
    <section aria-label="מדריך האירוע" className="border-t border-ink/10 py-4">
      {/* The whole row opens the instructor's profile. */}
      <a
        className="-mx-2 flex items-center gap-4 rounded-card p-2 transition-colors active:bg-sand"
        href={hostHref(host.id)}
      >
        {host.photo ? (
          <img alt="" className="size-14 shrink-0 rounded-full object-cover" src={host.photo} />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-header-control text-heading font-bold text-ink"
          >
            {host.name.trim().charAt(0)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-title font-bold text-ink">
            {host.role}: {host.name}
          </h3>
          {host.bio && <p className="text-meta text-ink-muted">{host.bio}</p>}
        </div>
        <ChevronForwardIcon className="text-ink-muted" />
      </a>
    </section>
  )
}

export default function EventPage({ event, onBack }: { event: SiteEvent; onBack: () => void }) {
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const location = splitLocation(event.location)
  const longDate = formatEventDates(event.dates, "long")
  const shortDate = badgeLabel(event)
  // A fixed card price is used on the page too when no range is given.
  const priceText = event.priceRange ?? priceLabel(event)
  const related = relatedEvents(event)
  const relatedItems = related.items
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`

  useEffect(() => {
    const previous = document.title
    document.title = `${event.title} · המרחב`
    return () => {
      document.title = previous
    }
  }, [event.title])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const showToast = (message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }

  const share = async () => {
    // Share the event's static share page: unlike the #/event/ route, crawlers (WhatsApp, Facebook) can read its preview tags.
    const url = new URL(`${import.meta.env.BASE_URL}${sharePath(event.id)}`, window.location.origin).href
    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      showToast("הקישור הועתק")
    } catch (error) {
      if ((error as DOMException)?.name !== "AbortError") showToast("לא ניתן לשתף כרגע")
    }
  }

  return (
    <div className="flow-root min-h-full bg-surface md:bg-page pb-[calc(env(safe-area-inset-bottom)+96px)]">
      {/* Desktop (lg): photo and panel fill the shared content column (index.css: max-w-content). */}
      <div className="relative h-[208px] overflow-hidden bg-hero lg:mx-auto lg:mt-12 lg:h-[360px] lg:max-w-content lg:rounded-card">
        <Photo alt="" className="size-full object-cover" src={event.image} />
        <div className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+16px)] flex items-start justify-between">
          <button aria-label="חזרה" className={heroControl} onClick={onBack} type="button">
            <ChevronBackIcon />
          </button>
          <div className="flex gap-2">
            <button aria-label="שיתוף" className={heroControl} onClick={share} type="button">
              <ShareIcon />
            </button>
          </div>
        </div>
      </div>

      <main className="relative -mt-6 rounded-t-sheet bg-surface px-4 pt-6 lg:mx-auto lg:max-w-content lg:px-8">
        <h1 className="text-center text-display font-bold text-ink lg:text-display-lg">{event.title}</h1>
        {event.subtitle && <p className="mt-1 text-center text-body text-ink-muted">{event.subtitle}</p>}

        <ul className="mt-4 divide-y divide-ink/10">
          {longDate && <DetailRow icon={<CalendarIcon />} primary={longDate} secondary={event.time} />}
          <DetailRow
            action={
              <a
                className="-me-2 inline-flex h-10 shrink-0 items-center gap-1 rounded-control px-2 text-meta font-semibold text-accent active:bg-sand"
                href={mapsUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                הצגת מיקום במפה
                <ChevronForwardIcon size={16} />
              </a>
            }
            icon={<MapPinIcon />}
            primary={location.primary}
            secondary={location.secondary}
          />
          {priceText && <DetailRow icon={<TagIcon />} primary={priceText} secondary="למשתתף" />}
        </ul>

        {event.about && <About text={event.about} />}

        {event.host && <HostRow host={event.host} />}

        {relatedItems.length > 0 && (
        <section className="border-t border-ink/10 pt-6 pb-2">
          <SectionHeader
            actionHref={listingHref("events")}
            actionLabel="צפייה בכל האירועים"
            className=""
            title={related.sameArea ? `עוד ב${event.area}` : "אירועים נוספים"}
          />
          {/* The home rails' carousel (drag, arrows, swipe), edge to edge of the panel. */}
          <div className="-mx-4 mt-4 lg:-mx-8">
            <Rail className="lg:scroll-px-8 lg:px-8" label={related.sameArea ? `עוד ב${event.area}` : "אירועים נוספים"}>
              {relatedItems.map((item) => (
                <li className={railItem} key={item.id}>
                  <EventCard event={item} size="rail" />
                </li>
              ))}
            </Rail>
          </div>
        </section>
        )}
      </main>

      {toast && (
        <p
          className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+96px)] z-30 mx-auto w-fit rounded-control bg-ink px-4 py-2 text-meta text-white"
          role="status"
        >
          {toast}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 rounded-t-sheet bg-surface px-4 py-4 pb-[calc(env(safe-area-inset-bottom)+16px)] shadow-[0_-4px_16px_-4px_rgba(45,38,30,0.12)]">
        <div className="flex items-center justify-between gap-4 lg:mx-auto lg:max-w-content lg:px-4">
          {priceText ? (
            <div className="min-w-0">
              <p className="text-meta text-ink-muted">מחיר למשתתף</p>
              <p className="text-heading font-bold text-ink">{priceText}</p>
            </div>
          ) : shortDate ? (
            <div className="min-w-0">
              <p className="text-meta text-ink-muted">מועד</p>
              <p className="text-title font-bold text-ink">{shortDate}</p>
            </div>
          ) : (
            <span />
          )}
          <RegisterButton event={event} />
        </div>
      </div>
    </div>
  )
}
