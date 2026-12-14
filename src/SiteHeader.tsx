/**
 * Site header family (shared by every page): the desktop / tablet bar with its navigation, the phone bar, the
 * event page's desktop header and the phone category strip. Category selection is shared through CategoryContext.
 * Documented in Storybook → Navigation.
 */
import { createContext, useContext, type RefObject } from "react"
import { images } from "./data"
import { BellIcon, MenuIcon, UserIcon } from "./icons"
import Logo from "./Logo"
import { iconButtonClass } from "./ui"
import { smartHeaderClass, useSmartHeader } from "./useSmartHeader"

/* Listed in reading order (right → left in RTL). */
export const categories = [
  { name: "יוגה", image: images.yoga },
  { name: "מדיטציה", image: images.meditation },
  { name: "סדנאות", image: images.workshops },
  { name: "ריטריטים", image: images.retreats },
  { name: "קהילה", image: images.community },
  { name: "וולנס", image: images.wellness },
]

/* Desktop header nav, in reading order: page links at both ends, four categories between them. */
export type HeaderNavItem = { label: string; href: string; page: Page } | { label: string; category: string }
export const headerNav: HeaderNavItem[] = [
  { label: "עלינו", href: "#/about", page: "about" },
  { label: "יוגה", category: "יוגה" },
  { label: "מדיטציה", category: "מדיטציה" },
  { label: "סדנאות", category: "סדנאות" },
  { label: "ריטריטים", category: "ריטריטים" },
  { label: "צרו קשר", href: "#/contact", page: "contact" },
]

/** The selected category (mobile circle strip, desktop header nav). Selection is visual only: events have no
    category data yet. */
export const CategoryContext = createContext<{ category: string; setCategory: (name: string) => void }>({
  category: categories[0].name,
  setCategory: () => {},
})

export type Page = "home" | "about" | "contact" | "listing" | "host" | "hosts" | "join" | "event"

/** Desktop / tablet header (md+): logo on the right, the nav (about, four categories, contact), profile and bell on
    the left; a thin brown underline marks the active item. No hamburger and no category circles here. */
export function DesktopHeader({ current }: { current: Page }) {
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

export function AppHeader({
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
export function CategoryStrip() {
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

/** md+ header of the event page: the same DesktopHeader with the same smart sticky behaviour. */
export function EventSiteHeader() {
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
