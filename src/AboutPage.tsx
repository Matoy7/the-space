import { useEffect } from "react"
import { ContactCta } from "./ContactPage"

const photo = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

/* Layout follows the approved reference: centred title + subtitle, a two-column collage (one tall photo on the
   left, two stacked on the right, 4px gaps, subtle 8px corners) and a centred paragraph. */
export default function AboutPage() {
  useEffect(() => {
    const previous = document.title
    document.title = "אודות המרחב · המרחב"
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <main className="px-4 pt-4 pb-12 text-center md:pt-8 lg:mx-auto lg:w-full lg:max-w-page lg:pt-12 lg:pb-16">
      <div className="mx-auto max-w-reading">
      <h1 className="text-display font-bold text-ink lg:text-display-lg">אודות המרחב</h1>
      <p className="mt-1 text-body text-ink-muted">מקום אחד לכל מה שטוב לגוף, לנפש ולחיים מאוזנים יותר.</p>

      {/* dir="ltr": the large photo sits on the left, as in the reference (an RTL grid would mirror it). */}
      <div className="mt-6 grid aspect-[441/257] grid-cols-[222fr_214fr] grid-rows-2 gap-1" dir="ltr">
        <img
          alt="אישה יושבת מול הים בשקיעה"
          className="row-span-2 size-full rounded-card object-cover"
          src={photo("hd/about-nature.jpg")}
        />
        <img alt="מזרן יוגה מגולגל" className="size-full rounded-card object-cover" src={photo("hd/about-mat.jpg")} />
        <img alt="ענף זית באור השקיעה" className="size-full rounded-card object-cover" src={photo("hd/about-olive.jpg")} />
      </div>

      <p className="mt-6 text-body text-ink">
        המרחב הוא בית דיגיטלי לאנשים שמחפשים השראה, תרגול וחיבור דרך סדנאות, שיעורים, ריטריטים ואירועי וולנס בישראל.
        אנחנו מאמינים בכוח של חוויות משמעותיות ליצור שינוי אמיתי, ולכן ריכזנו עבורכם מגוון פעילויות במקום אחד – כך
        שיהיה קל ונעים למצוא את מה שמתאים לכם.
      </p>

      <ContactCta />
      </div>
    </main>
  )
}
