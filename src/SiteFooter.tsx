/** Site footer (every page). Documented in Storybook → Navigation / Footer. */
import { useContext } from "react"
import { listingHref } from "./data"
import Logo from "./Logo"
import { CategoryContext } from "./SiteHeader"

/* Footer navigation. Every item leads to an existing page; the two category items open the home page with that
   category selected (as in the header). */
type FooterLink = { label: string; href: string } | { label: string; category: string }
export const footerGroups: { title: string; links: FooterLink[]; desktopOnly?: boolean }[] = [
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
    // Phones reach these pages from the menu drawer, so the group shows from md only.
    title: "אודות",
    desktopOnly: true,
    links: [
      { label: "אודות המרחב", href: "#/about" },
      { label: "יצירת קשר", href: "#/contact" },
    ],
  },
]

/**
 * Site footer: deep brown band with ivory type (footer-* tokens). lg: brand column on the right, a thin divider, then
 * three link columns; md: brand above the three columns. Phones get their own stacked layout: brand right-aligned
 * at the top, then the two link groups (each a two-column link list) separated by hairlines; the "אודות" group is
 * left out (those pages are in the menu drawer). Below a divider, the copyright. Legal pages and social links appear here once they exist (none are configured yet).
 */
export default function SiteFooter({ barInset = false }: { barInset?: boolean }) {
  const year = new Date().getFullYear()
  const { setCategory } = useContext(CategoryContext)
  const linkClass =
    "flex min-h-11 items-center text-body text-footer-muted transition-colors duration-200 hover:text-footer-hover focus-visible:text-footer-hover focus-visible:outline-none md:min-h-10"
  return (
    // barInset: the event page's fixed registration bar covers the last 96px, so the footer reaches past it.
    <footer
      className={`mt-auto rounded-t-sheet bg-footer px-4 pt-10 text-footer-ink md:pt-16 ${
        barInset ? "pb-[calc(env(safe-area-inset-bottom)+120px)]" : "pb-[calc(env(safe-area-inset-bottom)+24px)] lg:pb-8"
      }`}
    >
      {/* Lines up with every page's content column (max-w-content, 960px). */}
      <div className="lg:mx-auto lg:max-w-content">
        <div className="flex flex-col gap-6 md:gap-12 lg:flex-row lg:gap-0">
          {/* Brand: phones — logo, tagline and description aligned to the right; md+ — logo centred over the tagline. */}
          <div className="lg:w-[34%] lg:shrink-0 lg:border-e lg:border-footer-line lg:pe-12">
            <div className="flex flex-col items-start md:inline-flex md:items-center">
              <Logo className="h-24 md:h-28" light />
              <p className="mt-4 text-display font-semibold text-footer-ink">לגלות, להיפגש, לחוות.</p>
            </div>
            <p className="mt-2 max-w-[28ch] text-body text-footer-muted">סדנאות, ריטריטים וחוויות מיוחדות ברחבי הארץ.</p>
          </div>
          <nav aria-label="ניווט בתחתית העמוד" className="flex flex-col md:grid md:grid-cols-3 md:gap-x-4 lg:flex-1 lg:ps-12">
            {footerGroups.map((group) => (
              <section
                aria-labelledby={`footer-${group.title}`}
                // Phones: a hairline above each group; md+: plain columns.
                className={`border-t border-footer-line/50 py-4 md:border-t-0 md:py-0 ${group.desktopOnly ? "hidden md:block" : ""}`}
                key={group.title}
              >
                <h2 className="text-title font-semibold text-footer-ink" id={`footer-${group.title}`}>
                  {group.title}
                </h2>
                {/* Phones: two link columns per group; md+: one list. */}
                <ul className="mt-1 grid grid-cols-2 gap-x-4 md:mt-2 md:block">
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
        <div className="border-t border-footer-line pt-6 md:mt-12">
          <p className="text-meta text-footer-muted">© {year} המרחב. כל הזכויות שמורות.</p>
        </div>
      </div>
    </footer>
  )
}
