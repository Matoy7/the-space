import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import AboutPage from "./AboutPage"
import EventCard from "./EventCard"
import HostPage from "./HostPage"
import HostsPage from "./HostsPage"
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
  selectedRetreatIds,
  upcomingIds,
} from "./data"
import FeaturedCarousel from "./FeaturedCarousel"
import SiteFooter from "./SiteFooter"
import { AppHeader, CategoryContext, CategoryStrip, EventSiteHeader, categories, type Page } from "./SiteHeader"
import Rail, { railItem } from "./Rail"
import { SectionHeader } from "./ui"

const featuredRetreats = byIds(featuredIds)
const eventCards = byIds(upcomingIds)
const selectedRetreats = byIds(selectedRetreatIds)

/* ---------- Sections ---------- */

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
