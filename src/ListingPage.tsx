import { useEffect, useMemo, useRef, useState } from "react"
import FilterSheet from "./FilterSheet"
import EventCard from "./EventCard"
import { listings, type ListingId, type SiteEvent } from "./data"
import { defaultFilters, useFiltered, useFilters } from "./filters"
import { ChevronBackIcon, FilterIcon } from "./icons"
import { EmptyState, buttonClass, iconButtonClass } from "./ui"

/** Items rendered per step; "הצגת עוד" adds the next batch, so long collections never render all at once. */
const PAGE_SIZE = 10

/* Full vertical listing behind a section's "הצג הכל": one column of the shared event cards, each batch appended
   below, with the location / date / price filter (the only place the site filters live). "#/events", "#/retreats". */
export default function ListingPage({ id, onBack }: { id: ListingId; onBack: () => void }) {
  const { title, emptyText, items } = listings[id]
  return <EventListPage emptyText={emptyText} filtered items={useMemo(items, [items])} onBack={onBack} title={title} />
}

/**
 * Shared vertical event list page (category listings, an instructor's activities).
 * `filtered`: apply the site filters (category listings); an instructor's own list is always complete.
 */
export function EventListPage({
  title,
  emptyText,
  items,
  filtered = false,
  onBack,
}: {
  title: string
  emptyText: string
  items: SiteEvent[]
  filtered?: boolean
  onBack: () => void
}) {
  const filters = useFilters()
  const filteredItems = useFiltered(items)
  const all = filtered ? filteredItems : items
  const active = filtered && filters.active
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [sheetOpen, setSheetOpen] = useState(false)
  const filterButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.title
    document.title = `${title} · המרחב`
    return () => {
      document.title = previous
    }
  }, [title])

  return (
    <main className="px-4 pt-4 pb-12 md:pt-8 lg:mx-auto lg:w-full lg:max-w-page lg:pt-12 lg:pb-16">
      <div className="flex items-center gap-2">
        <button
          aria-label="חזרה"
          className={iconButtonClass("ghost", "-ms-2")}
          onClick={onBack}
          type="button"
        >
          <ChevronBackIcon />
        </button>
        <h1 className="min-w-0 flex-1 text-display font-bold text-ink lg:text-display-lg">{title}</h1>
        {filtered && (
          // Icon-only trigger for the location / date / price sheet; a dot marks applied filters.
          <button
            aria-controls="filter-sheet"
            aria-expanded={sheetOpen}
            aria-haspopup="dialog"
            aria-label={active ? "סינון תוצאות (פעיל)" : "סינון תוצאות"}
            className={iconButtonClass("soft", "relative")}
            onClick={() => setSheetOpen(true)}
            ref={filterButton}
            type="button"
          >
            <FilterIcon />
            {active && (
              <span
                aria-hidden="true"
                className="absolute end-2 top-2 size-2 rounded-full bg-accent ring-2 ring-control"
              />
            )}
          </button>
        )}
      </div>
      {filtered && <FilterSheet onClose={() => setSheetOpen(false)} open={sheetOpen} returnFocusTo={filterButton} />}

      {all.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            action={
              active && (
                <button className={buttonClass("secondary", "sm")} onClick={() => filters.setFilters(defaultFilters)} type="button">
                  ניקוי הכל
                </button>
              )
            }
            text={active ? "אין תוצאות שמתאימות לבחירה" : emptyText}
          />
        </div>
      ) : (
        <>
          <ul aria-label={title} className="mt-6 flex flex-col gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {all.slice(0, visible).map((event) => (
              <li key={event.id}>
                <EventCard event={event} size="list" />
              </li>
            ))}
          </ul>
          {visible < all.length && (
            <button
              className={buttonClass("secondary", "md", "mx-auto mt-6 flex w-full max-w-sm")}
              onClick={() => setVisible((n) => n + PAGE_SIZE)}
              type="button"
            >
              הצגת עוד
            </button>
          )}
        </>
      )}
    </main>
  )
}
