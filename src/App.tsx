import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react"
import AboutPage from "./AboutPage"
import EventCard from "./EventCard"
import HostPage from "./HostPage"
import HostsPage from "./HostsPage"
import Logo from "./Logo"
import JoinPage from "./JoinPage"
import RegionCarousel from "./RegionCarousel"
import ListingPage, { EventListPage } from "./ListingPage"
import ContactPage from "./ContactPage"
import EventPage from "./EventPage"
import { FilterProvider, byNextDate, discoveryRegions, regionEvents, type PlaceRegionId } from "./filters"
import SideDrawer from "./SideDrawer"
import {
  byIds,
  eventsByHost,
  hosts,
  listingHref,
  listings,
  type ListingId,
  events,
  featuredIds,
  images,
  selectedRetreatIds,
  upcomingIds,
  type SiteEvent,
} from "./data"
import { BellIcon, MenuIcon, UserIcon } from "./icons"
import { smartHeaderClass, useSmartHeader } from "./useSmartHeader"
import Rail, { railItem } from "./Rail"
import { SectionHeader, iconButtonClass } from "./ui"

const featuredRetreats = byIds(featuredIds)
const eventCards = byIds(upcomingIds)
const selectedRetreats = byIds(selectedRetreatIds)

const AUTOPLAY_MS = 2500
const SWIPE_THRESHOLD_PX = 40
const LONG_PRESS_MS = 500


/* Listed in reading order (right → left in RTL). */
const categories = [
  { name: "יוגה", image: images.yoga },
  { name: "מדיטציה", image: images.meditation },
  { name: "סדנאות", image: images.workshops },
  { name: "ריטריטים", image: images.retreats },
  { name: "קהילה", image: images.community },
  { name: "וולנס", image: images.wellness },
]

/* Desktop header nav, in reading order: page links at both ends, four categories between them. */
type HeaderNavItem = { label: string; href: string; page: Page } | { label: string; category: string }
const headerNav: HeaderNavItem[] = [
  { label: "עלינו", href: "#/about", page: "about" },
  { label: "יוגה", category: "יוגה" },
  { label: "מדיטציה", category: "מדיטציה" },
  { label: "סדנאות", category: "סדנאות" },
  { label: "ריטריטים", category: "ריטריטים" },
  { label: "צרו קשר", href: "#/contact", page: "contact" },
]

/* ---------- Sections ---------- */


/** The selected category (mobile circle strip, desktop header nav). Selection is visual only: events have no
    category data yet. */
const CategoryContext = createContext<{ category: string; setCategory: (name: string) => void }>({
  category: categories[0].name,
  setCategory: () => {},
})

type Page = "home" | "about" | "contact" | "listing" | "host" | "hosts" | "join" | "event"

/** Desktop / tablet header (md+): logo on the right, the nav (about, four categories, contact), profile and bell on
    the left; a thin brown underline marks the active item. No hamburger and no category circles here. */
function DesktopHeader({ current }: { current: Page }) {
  const { category, setCategory } = useContext(CategoryContext)
  return (
    // The divider sits on this inset row (not the full-width header), so it stops short of the edges as in the reference.
    <div className="mx-4 hidden h-24 items-stretch border-b border-line/70 px-4 md:flex lg:mx-6 lg:px-6 min-[1680px]:mx-auto min-[1680px]:max-w-[1632px]">
      <h1 className="flex shrink-0 items-center">
        <a aria-label="המרחב — לעמוד הבית" className="flex items-center" href="#">
          {/* 84px: the round mark needs the room for its word to read comfortably. */}
          <Logo className="h-[84px]" />
        </a>
      </h1>
      <nav aria-label="ניווט ראשי" className="ms-8 flex lg:ms-12 xl:ms-20">
        <ul className="flex items-stretch gap-4 lg:gap-10 xl:gap-12">
          {headerNav.map((item) => {
            const active = "page" in item ? current === item.page : current === "home" && item.category === category
            // The underline hangs off the label itself (not the 96px row): exactly the text's width, 2px, about 20px
            // under the letters, absolutely placed so selecting an item never moves anything.
            const cls = `flex items-center px-1 text-body font-medium whitespace-nowrap text-ink transition-colors lg:text-nav ${
              active ? "" : "hover:text-accent"
            }`
            const label = (text: string) => (
              <span
                className={`relative after:absolute after:inset-x-0 after:top-[calc(100%+var(--nav-underline-gap))] after:h-0.5 after:rounded-full after:bg-accent after:transition-[opacity,scale] after:duration-300 after:ease-out after:content-[''] motion-reduce:after:transition-none ${
                  active ? "after:scale-x-100 after:opacity-100" : "after:scale-x-50 after:opacity-0"
                }`}
              >
                {text}
              </span>
            )
            return (
              <li className="flex" key={item.label}>
                {"page" in item ? (
                  <a aria-current={active ? "page" : undefined} className={cls} href={item.href}>
                    {label(item.label)}
                  </a>
                ) : (
                  <button
                    aria-pressed={active}
                    className={cls}
                    onClick={() => {
                      setCategory(item.category)
                      // From another page, a category opens the home page with it selected.
                      if (current !== "home") window.location.hash = ""
                    }}
                    type="button"
                  >
                    {label(item.label)}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
      {/* RTL: last in the row = far left (bell), as in the reference. */}
      <div className="ms-auto flex items-center gap-2">
        {/* No accounts exist yet: shown like the bell, without pretending to sign anyone in. */}
        <button
          aria-label="אזור אישי"
          className={iconButtonClass("bar", "text-accent")}
          type="button"
        >
          <UserIcon size={24} />
        </button>
        <button
          aria-label="התראות"
          className={iconButtonClass("ghost")}
          type="button"
        >
          <BellIcon size={26} />
        </button>
      </div>
    </div>
  )
}

function AppHeader({
  current,
  menuButtonRef,
  menuOpen,
  onOpenMenu,
}: {
  current: Page
  menuButtonRef: RefObject<HTMLButtonElement | null>
  menuOpen: boolean
  onOpenMenu: () => void
}) {
  const smart = useSmartHeader<HTMLElement>()
  return (
    // Smart sticky header: slides away while scrolling down, back as soon as the page scrolls up (useSmartHeader).
    <header
      className={`${smartHeaderClass(smart.hidden)} bg-control pt-[env(safe-area-inset-top)]`}
      onFocusCapture={smart.reveal}
      ref={smart.ref}
    >
      <DesktopHeader current={current} />
      {/* Mobile (< md): compact bar. Equal 1fr side columns keep the logo centred on the viewport. */}
      <div className="grid h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-4 md:hidden">
        <button
          aria-controls="site-drawer"
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          aria-label="פתח תפריט"
          className={iconButtonClass("bar", "justify-self-start")}
          onClick={onOpenMenu}
          ref={menuButtonRef}
          type="button"
        >
          <MenuIcon />
        </button>
        {/* Same logo asset and size as the footer. */}
        <h1 className="justify-self-center">
          <Logo className="h-[58px]" />
        </h1>
        <button aria-label="התראות" className={iconButtonClass("bar", "justify-self-end")} type="button">
          <BellIcon />
        </button>
      </div>
    </header>
  )
}

/** Story-style category circles. Tapping one selects it (single selection). There is no category data on events yet,
    so selection is visual only and does not filter the lists. */
function CategoryStrip() {
  const { category: selected, setCategory: onSelect } = useContext(CategoryContext)
  return (
    // Mobile only: from md the categories live in the header nav.
    <nav aria-label="קטגוריות" className="md:hidden">
      <ul className="flex snap-x gap-4 overflow-x-auto scroll-px-4 px-4 py-1 lg:justify-center lg:gap-10">
        {categories.map((category) => {
          const isSelected = category.name === selected
          return (
            <li className="shrink-0 snap-start" key={category.name}>
              <button
                aria-pressed={isSelected}
                className="group flex w-16 flex-col items-center gap-2 lg:w-20"
                onClick={() => onSelect(category.name)}
                type="button"
              >
                <span
                  className={`flex size-16 items-center justify-center rounded-full border-2 p-0.5 transition-[border-color,transform] duration-200 group-active:scale-95 motion-reduce:transition-none lg:size-20 ${
                    isSelected ? "border-accent" : "border-transparent"
                  }`}
                >
                  <img
                    alt=""
                    className="size-full rounded-full object-cover"
                    height={56}
                    src={category.image}
                    width={56}
                  />
                </span>
                <span
                  className={`text-meta whitespace-nowrap transition-colors duration-200 ${
                    isSelected ? "font-bold text-ink" : "font-medium text-ink-muted"
                  }`}
                >
                  {category.name}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function FeaturedSlide({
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

function FeaturedCarousel({ slides }: { slides: SiteEvent[] }) {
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

/* Sticky header (64px; 96px from md) + 8px breathing room when jumping to a section via an anchor. */
const anchorOffset = "scroll-mt-[calc(env(safe-area-inset-top)+72px)] md:scroll-mt-[104px]"

function UpcomingEvents() {
  return (
    <section className={`flex flex-col gap-4 ${anchorOffset}`} id="events">
      <SectionHeader actionHref={listingHref("events")} title="אירועים קרובים" />
      <Rail label="אירועים קרובים">
        {eventCards.map((event) => (
          <li className={railItem} key={event.id}>
            <EventCard event={event} size="rail" />
          </li>
        ))}
      </Rail>
    </section>
  )
}

function FeaturedRetreats() {
  return (
    <section className={`flex flex-col gap-4 ${anchorOffset}`} id="retreats">
      <SectionHeader actionHref={listingHref("retreats")} title="ריטריטים נבחרים" />
      <Rail label="ריטריטים נבחרים">
        {selectedRetreats.map((event) => (
          <li className={railItem} key={event.id}>
            <EventCard event={event} size="rail" />
          </li>
        ))}
      </Rail>
    </section>
  )
}

/* Footer navigation. Every item leads to an existing page; the two category items open the home page with that
   category selected (as in the header). */
type FooterLink = { label: string; href: string } | { label: string; category: string }
const footerGroups: { title: string; links: FooterLink[] }[] = [
  {
    title: "גילוי חוויות",
    links: [
      { label: "יוגה ומדיטציה", category: "יוגה" },
      { label: "סדנאות", category: "סדנאות" },
      { label: "ריטריטים", href: listingHref("retreats") },
      { label: "כל האירועים", href: listingHref("events") },
    ],
  },
  {
    title: "למנחים ולמארגנים",
    links: [
      { label: "הצטרפות למרחב", href: "#/join" },
      { label: "מדריכים ומנחים", href: "#/hosts" },
      // The join page is where an activity gets published ("הציגו את העשייה שלכם").
      { label: "פרסום פעילות", href: "#/join" },
    ],
  },
  {
    title: "אודות",
    links: [
      { label: "אודות המרחב", href: "#/about" },
      { label: "יצירת קשר", href: "#/contact" },
    ],
  },
]

/**
 * Site footer: deep brown band with ivory type (footer-* tokens). lg: brand column on the right, a thin divider, then
 * three link columns; md: brand above the three columns; phones: brand, then the groups two per row. Below a divider,
 * the copyright. Legal pages and social links appear here once they exist (none are configured yet).
 */
function SiteFooter({ barInset = false }: { barInset?: boolean }) {
  const year = new Date().getFullYear()
  const { setCategory } = useContext(CategoryContext)
  const linkClass =
    "flex min-h-10 items-center text-body text-footer-muted transition-colors duration-200 hover:text-footer-hover focus-visible:text-footer-hover focus-visible:outline-none"
  return (
    // barInset: the event page's fixed registration bar covers the last 96px, so the footer reaches past it.
    <footer
      className={`mt-auto rounded-t-sheet bg-footer px-4 pt-12 text-footer-ink md:pt-16 ${
        barInset ? "pb-[calc(env(safe-area-inset-bottom)+120px)]" : "pb-[calc(env(safe-area-inset-bottom)+24px)] lg:pb-8"
      }`}
    >
      {/* Lines up with every page's content column (max-w-content, 960px). */}
      <div className="lg:mx-auto lg:max-w-content">
        <div className="flex flex-col gap-12 lg:flex-row lg:gap-0">
          {/* Brand: logo centred over the tagline, description below. */}
          <div className="lg:w-[34%] lg:shrink-0 lg:border-e lg:border-footer-line lg:pe-12">
            <div className="inline-flex flex-col items-center">
              <Logo className="h-28" light />
              <p className="mt-4 text-display font-semibold text-footer-ink">לגלות, להיפגש, לחוות.</p>
            </div>
            <p className="mt-2 max-w-[28ch] text-body text-footer-muted">סדנאות, ריטריטים וחוויות מיוחדות ברחבי הארץ.</p>
          </div>
          <nav aria-label="ניווט בתחתית העמוד" className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:flex-1 lg:ps-12">
            {footerGroups.map((group) => (
              <section aria-labelledby={`footer-${group.title}`} key={group.title}>
                <h2 className="text-title font-semibold text-footer-ink" id={`footer-${group.title}`}>
                  {group.title}
                </h2>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {"href" in link ? (
                        <a className={linkClass} href={link.href}>
                          {link.label}
                        </a>
                      ) : (
                        <button
                          className={linkClass}
                          onClick={() => {
                            setCategory(link.category)
                            if (window.location.hash && window.location.hash !== "#") window.location.hash = ""
                            window.scrollTo({ top: 0, behavior: "smooth" })
                          }}
                          type="button"
                        >
                          {link.label}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </div>
        <div className="mt-12 border-t border-footer-line pt-6">
          <p className="text-meta text-footer-muted">© {year} המרחב. כל הזכויות שמורות.</p>
        </div>
      </div>
    </footer>
  )
}

/* Hash routes keep deep links working on GitHub Pages: "#/event/<id>" is an event page, "#/events" and "#/retreats"
   are full listings ("הצג הכל"), "#/region/<id>" lists a region's activities, "#/hosts" is the instructors directory, "#/join" the instructor sign-up, "#/host/<id>" an instructor profile and "#/host/<id>/events" their activities,
   "#/about" and "#/contact" are pages; any other hash is the home page. */
type Route =
  | { name: "home" }
  | { name: "about" }
  | { name: "contact" }
  | { name: "event"; id: string }
  | { name: "listing"; id: ListingId }
  | { name: "host"; id: string }
  | { name: "hostEvents"; id: string }
  | { name: "region"; id: PlaceRegionId }
  | { name: "hosts" }
  | { name: "join" }

function parseRoute(hash: string): Route {
  if (hash === "#/about") return { name: "about" }
  if (hash === "#/contact") return { name: "contact" }
  if (hash === "#/hosts") return { name: "hosts" }
  if (hash === "#/join") return { name: "join" }
  const listing = hash.slice(2)
  if (hash.startsWith("#/") && Object.prototype.hasOwnProperty.call(listings, listing)) return { name: "listing", id: listing as ListingId }
  const region = discoveryRegions.find((r) => hash === `#/region/${r.id}`)
  if (region) return { name: "region", id: region.id }
  const host = hash.match(/^#\/host\/([\w-]+)(\/events)?$/)
  if (host && hosts[host[1]]) return { name: host[2] ? "hostEvents" : "host", id: host[1] }
  const match = hash.match(/^#\/event\/([\w-]+)$/)
  return match && events[match[1]] ? { name: "event", id: match[1] } : { name: "home" }
}

function useRoute() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))
  // This tab's in-app history (hashes), so "back" returns to the page the visitor came from.
  const stack = useRef<string[]>([window.location.hash])
  // Scroll position of each page when it was left, restored when coming back to it.
  const scrollByHash = useRef(new Map<string, number>())
  const isReturn = useRef(false)

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual"
    const onHashChange = () => {
      const hash = window.location.hash
      const s = stack.current
      scrollByHash.current.set(s[s.length - 1], window.scrollY)
      isReturn.current = s.length > 1 && s[s.length - 2] === hash
      if (isReturn.current) s.pop()
      else s.push(hash)
      setRoute(parseRoute(hash))
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  // Returning to a page restores its position; otherwise pages open at the top (home: at a section anchor if given).
  useLayoutEffect(() => {
    const saved = scrollByHash.current.get(window.location.hash)
    if (isReturn.current && saved !== undefined) {
      window.scrollTo({ top: saved, behavior: "instant" })
      return
    }
    const anchor = route.name === "home" ? window.location.hash.slice(1) : ""
    const target = anchor ? document.getElementById(anchor) : null
    if (target) target.scrollIntoView({ block: "start", behavior: "instant" })
    else window.scrollTo({ top: 0, behavior: "instant" })
  }, [route])

  const goBack = () => {
    if (stack.current.length > 1) {
      history.back()
      return
    }
    // Opened directly from a link: there is no previous page in the site, so go to the home page.
    history.replaceState(null, "", window.location.pathname + window.location.search)
    stack.current = [""]
    isReturn.current = false
    setRoute({ name: "home" })
  }

  return { route, goBack }
}

/** Shared page chrome: the site header (logo, menu, bell) and its side menu. */
/** md+ header of the event page: the same DesktopHeader with the same smart sticky behaviour. */
function EventSiteHeader() {
  const smart = useSmartHeader<HTMLElement>()
  return (
    <header
      className={`${smartHeaderClass(smart.hidden)} hidden bg-control md:block`}
      onFocusCapture={smart.reveal}
      ref={smart.ref}
    >
      <DesktopHeader current="event" />
    </header>
  )
}

function SiteShell({ current, children }: { current: Exclude<Page, "event">; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  return (
    // Every page: header, the page, and the site footer pinned to the bottom of short pages.
    <div className="flex min-h-full flex-col bg-page">
      <AppHeader current={current} menuButtonRef={menuButtonRef} menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
      <SideDrawer current={current} onClose={() => setMenuOpen(false)} open={menuOpen} returnFocusTo={menuButtonRef} />
    </div>
  )
}

function HomePage() {
  return (
    <SiteShell current="home">
      {/* Desktop: every row (hero, upcoming, regions, retreats) fills the shared page column (index.css: max-w-page). */}
      <main className="flex flex-col gap-8 pt-4 pb-12 md:pt-8 lg:mx-auto lg:w-full lg:max-w-page lg:gap-12 lg:pt-12 lg:pb-16">
        <CategoryStrip />
        <FeaturedCarousel slides={featuredRetreats} />
        <UpcomingEvents />
        <RegionCarousel />
        <FeaturedRetreats />
      </main>
    </SiteShell>
  )
}

function App() {
  const { route, goBack } = useRoute()
  // Lives above the router so the chosen category survives a visit to an event page.
  const [category, setCategory] = useState<string>(categories[0].name)
  const categoryValue = useMemo(() => ({ category, setCategory }), [category])
  return (
    <CategoryContext.Provider value={categoryValue}>
    <FilterProvider>
      {route.name === "event" ? (
        // The wrapper grows with the page (like SiteShell), so the sticky header stays pinned for the whole scroll.
        <div className="flex min-h-full flex-col">
          {/* md+: the same 96px site header as every other page (phones keep the event's full-bleed photo). */}
          <EventSiteHeader />
          <EventPage event={events[route.id]} key={route.id} onBack={goBack} />
          <SiteFooter barInset />
        </div>
      ) : route.name === "join" ? (
        <SiteShell current="join">
          <JoinPage />
        </SiteShell>
      ) : route.name === "hosts" ? (
        <SiteShell current="hosts">
          <HostsPage />
        </SiteShell>
      ) : route.name === "host" ? (
        <SiteShell current="host">
          <HostPage host={hosts[route.id]} key={route.id} />
        </SiteShell>
      ) : route.name === "hostEvents" ? (
        <SiteShell current="host">
          <EventListPage
            emptyText="אין כרגע אירועים"
            items={byNextDate(eventsByHost(route.id))}
            key={route.id}
            onBack={goBack}
            title={`האירועים של ${hosts[route.id].name}`}
          />
        </SiteShell>
      ) : route.name === "region" ? (
        <SiteShell current="listing">
          <EventListPage
            emptyText="אין כרגע פעילויות באזור הזה"
            items={regionEvents(route.id)}
            key={route.id}
            onBack={goBack}
            title={discoveryRegions.find((r) => r.id === route.id)!.label}
          />
        </SiteShell>
      ) : route.name === "listing" ? (
        <SiteShell current="listing">
          <ListingPage id={route.id} key={route.id} onBack={goBack} />
        </SiteShell>
      ) : route.name === "about" ? (
        <SiteShell current="about">
          <AboutPage />
        </SiteShell>
      ) : route.name === "contact" ? (
        <SiteShell current="contact">
          <ContactPage />
        </SiteShell>
      ) : (
        <HomePage />
      )}
    </FilterProvider>
    </CategoryContext.Provider>
  )
}

export default App
