/* Single source of truth for events shown across the site. Every event has a stable id used in its URL. */

import { formatEventDates, type EventDates } from "./dates"

/* import.meta.env exists in the app bundle; this module is also read at build time (link previews), where it does not. */
const BASE = typeof import.meta.env === "object" ? import.meta.env.BASE_URL : "/"
const asset = (file: string) => `${BASE}assets/${file}`

/**
 * Large versions of photos, served on desktop widths only (see Photo in ui.tsx); phones keep the small files.
 * Two small files are byte-identical copies of the same photo, so both map to it.
 */
const largeBySmall: Record<string, string> = {
  [asset("f1bd4.png")]: asset("large/sea-yoga.jpg"),
  [asset("retreat-galilee.jpg")]: asset("large/galilee-yoga.jpg"),
  [asset("54a2d.png")]: asset("large/galilee-yoga.jpg"),
  [asset("retreat-ramon.jpg")]: asset("large/desert-meditation.jpg"),
  [asset("2a252.png")]: asset("large/desert-meditation.jpg"),
}

export const largeImage = (src: string): string | undefined => largeBySmall[src]

/* Photos under hd/ are 4× AI upscales (Real-ESRGAN x4plus) of the original small Figma exports. */
export const images = {
  logo: asset("logo.svg"),
  // The same artwork in the footer's ivory (#F5E9D9) for the dark footer — only the colour differs.
  logoLight: asset("logo-light.svg"),
  wellness: asset("hd/2af54.jpg"),
  community: asset("hd/089e8.jpg"),
  retreats: asset("hd/71e6d.jpg"),
  workshops: asset("hd/19244.jpg"),
  meditation: asset("hd/80ed4.jpg"),
  yoga: asset("hd/6d380.jpg"),
}

export type Host = {
  /** Stable slug used in the profile URL ("#/host/<id>"). */
  id: string
  name: string
  /** Shown before the name, e.g. "מדריכה". */
  role: string
  /** Short professional line (areas of expertise), shown under the name. */
  bio?: string
  /** Longer biography for the profile's "עליי" section; the section is hidden when missing. */
  about?: string
  /** Optional portrait; an initial is shown when missing. */
  photo?: string
  /** Optional wide profile image; the instructor's next activity image is used when missing. */
  cover?: string
  /** Contact links; each icon is shown only when its value is set. */
  instagram?: string
  website?: string
  /** International number, digits only (e.g. "972501234567"). */
  whatsapp?: string
  /** Explicit areas of expertise (labels from `expertiseTags`); derived from the data when not set. */
  expertise?: ExpertiseTag[]
}

export type SiteEvent = {
  /** Where to anchor the photo when the hero crops it (CSS object-position): `narrow` for the tall mobile frame,
      `wide` for the 8:3 desktop frame. Keeps faces and the main subject in view. Defaults to centre. */
  imageFocus?: { narrow?: string; wide?: string }
  id: string
  title: string
  /** Short descriptor shown under the title. */
  subtitle?: string
  /** Display location, "<venue>, <area>" or just "<area>". */
  location: string
  /** Area used for grouping ("more in …"); matches the header location picker. */
  area: string
  /** Calendar dates; no year is stored for the current events, so weekdays are not shown. */
  dates?: EventDates
  time?: string
  image: string
  /* The fields below have no data yet; the event page shows each section only when it is provided. */
  /** Fixed price per participant in whole shekels (0 = free). Shown on every card when set. */
  price?: number
  priceRange?: string
  about?: string
  /** Organizer, resolved from `hosts` by `hostId`. */
  host?: Host
  /** External registration page for this event. */
  registrationUrl?: string
  /** Set when registration exists but is not available. */
  registrationStatus?: "closed" | "full"
}

export const events: Record<string, SiteEvent> = {
  "yoga-by-the-sea": {
    id: "yoga-by-the-sea",
    title: "יוגה מול הים",
    subtitle: "ריטריט סופשבוע בחוף גורדון, תל אביב",
    location: "חוף גורדון, תל אביב",
    area: "תל אביב",
    dates: { month: 4, from: 17 }, // was "17-17 באפריל"
    image: asset("f1bd4.png"),
    imageFocus: { narrow: "64% 50%", wide: "50% 3%" },
  },
  "yoga-among-olives": {
    id: "yoga-among-olives",
    title: "יוגה בין הזיתים",
    location: "כפר ורדים, גליל מערבי",
    area: "גליל מערבי",
    dates: { month: 5, from: 8, to: 10 },
    image: asset("retreat-galilee.jpg"),
    imageFocus: { narrow: "34% 50%", wide: "50% 70%" },
  },
  "crater-sunrise": {
    id: "crater-sunrise",
    title: "זריחה במכתש",
    location: "מצפה רמון",
    area: "מצפה רמון",
    dates: { month: 5, from: 22, to: 24 },
    image: asset("retreat-ramon.jpg"),
    imageFocus: { narrow: "40% 50%", wide: "50% 72%" },
  },
  "sound-meditation": {
    id: "sound-meditation",
    title: "מדיטציית צלילים",
    location: "מרכז אננדה, תל אביב",
    area: "תל אביב",
    dates: { month: 4, from: 19 },
    time: "19:30",
    image: asset("hd/bcf2e.jpg"),
  },
  "desert-vipassana": {
    id: "desert-vipassana",
    title: "ויפאסנה במדבר",
    subtitle: "ריטריט מדיטציית ויפאסנה",
    location: "מדבר יהודה",
    area: "מדבר יהודה",
    dates: { month: 11, from: 2, to: 4 },
    image: asset("2a252.png"),
  },
  "galilee-yoga-retreat": {
    id: "galilee-yoga-retreat",
    title: "ריטריט יוגה בגליל",
    subtitle: "ריטריט יוגה בנוף הגליל",
    location: "גליל עליון",
    area: "גליל עליון",
    dates: { month: 11, from: 16 }, // was "16-16 בנובמבר"
    image: asset("hd/45898.jpg"),
  },
  "nature-connection": {
    id: "nature-connection",
    title: "חיבור לטבע",
    subtitle: "ריטריט יוגה וסדנאות בטבע",
    location: "גליל עליון",
    area: "גליל עליון",
    dates: { month: 5, from: 23, to: 25 }, // was "25-23 במאי"
    image: asset("54a2d.png"),
  },
}

/* ---------------------------------------------------------------------------------------------
 * DEMO CONTENT — sample summaries, organizers and prices written for the prototype (requested by the
 * site owner). Not real event details: replace with the real text and names before launch.
 * ------------------------------------------------------------------------------------------- */
/** Organizers (demo), keyed by a stable slug; events reference them by `hostId`. */
export const hosts: Record<string, Host> = {
  "noa-levi": { id: "noa-levi", name: "נועה לוי", role: "מדריכה", bio: "מורה ליוגה ויניאסה ומדיטציה" },
  "yael-barak": { id: "yael-barak", name: "יעל ברק", role: "מדריכה", bio: "מורה ליוגה האטה ויין" },
  "uri-shahar": { id: "uri-shahar", name: "אורי שחר", role: "מדריך", bio: "מנחה מדיטציה ומדריך טיולים במדבר" },
  "maya-cohen": { id: "maya-cohen", name: "מאיה כהן", role: "מדריכה", bio: "מטפלת בצלילים ומנחת מדיטציה" },
  "daniel-aviram": { id: "daniel-aviram", name: "דניאל אבירם", role: "מדריך", bio: "מורה לויפאסנה ולתרגול שתיקה" },
  "tamar-golan": { id: "tamar-golan", name: "תמר גולן", role: "מדריכה", bio: "מורה ליוגה אשטנגה ויין" },
  "ron-almog": { id: "ron-almog", name: "רון אלמוג", role: "מדריך", bio: "מורה ליוגה ומנחה סדנאות בטבע" },
}

const demoDetails: Record<string, Pick<SiteEvent, "about" | "price"> & { hostId: string }> = {
  "yoga-by-the-sea": {
    price: 1450,
    about: "סופשבוע של תרגול יוגה על החוף, עם שיעורי זריחה ושקיעה מול הים. בין השיעורים: מדיטציה מודרכת, תרגילי נשימה וזמן למנוחה. מתאים לכל הרמות ואין צורך בניסיון קודם. מומלץ להביא מזרן, מגבת ובקבוק מים.",
    hostId: "noa-levi",
  },
  "yoga-among-olives": {
    price: 2400,
    about: "שלושה ימים של יוגה בין עצי הזית של כפר ורדים: תרגול בוקר רך, הליכות בטבע ושיעורי ערב איטיים. נתארח במתחם כפרי עם ארוחות צמחוניות, ונשאיר זמן לשקט ולמנוחה. מתאים למתחילים ולמתרגלים ותיקים.",
    hostId: "yael-barak",
  },
  "crater-sunrise": {
    price: 1900,
    about: "ריטריט קטן ושקט על שפת מכתש רמון. נקום לפני הזריחה למדיטציה מול הנוף, נתרגל יוגה בבוקר ונצא להליכות קצרות במדבר. בערבים נקיים מעגלי שיחה ותצפית כוכבים. מספר המקומות מוגבל כדי לשמור על אווירה אינטימית.",
    hostId: "uri-shahar",
  },
  "sound-meditation": {
    price: 120,
    about: "ערב של הרפיה עמוקה בליווי קערות טיבטיות, גונג ופעמונים. נשכב בנוחות ונניח לצלילים להוביל את הנשימה ואת הגוף לשקט. אין צורך בניסיון קודם; כדאי להגיע בבגדים נוחים ולהביא שמיכה קלה.",
    hostId: "maya-cohen",
  },
  "desert-vipassana": {
    price: 1600,
    about: "שלושה ימים של שתיקה ותרגול ויפאסנה במדבר יהודה. נתרגל ישיבה והליכה מודעת, עם הנחיה קצרה בכל בוקר ושיחת סיכום בסוף כל יום. הלינה באוהלים פשוטים והארוחות צמחוניות. מתאים למי שכבר התנסה במדיטציה.",
    hostId: "daniel-aviram",
  },
  "galilee-yoga-retreat": {
    price: 380,
    about: "יום מלא של יוגה בנוף הגליל העליון: תרגול בוקר דינמי, סדנת נשימה אחר הצהריים ושיעור יין רגוע לסיום. ארוחת צהריים מקומית כלולה. מתאים לכל הרמות, עם התאמות למתחילים.",
    hostId: "tamar-golan",
  },
  "nature-connection": {
    price: 2100,
    about: "ריטריט של יוגה וסדנאות בלב הטבע של הגליל העליון. בתוכנית: תרגול יוגה יומי, סדנת צמחי מרפא, הליכה מודעת ביער וערב סביב המדורה. נישן בבקתות עץ ונאכל ארוחות מבושלות מתוצרת מקומית.",
    hostId: "ron-almog",
  },
}
for (const [id, { hostId, ...details }] of Object.entries(demoDetails)) {
  Object.assign(events[id], details, { host: hosts[hostId] })
}

/* ---------------------------------------------------------------------------------------------
 * DEMO EVENTS — temporary sample activities added so the home carousels have enough cards to show dragging and
 * arrow navigation (requested by the site owner). Titles, places, dates, prices and texts are made up; each uses a
 * photo of its own. Remove this block (and the ids in upcomingIds / selectedRetreatIds) before launch.
 * ------------------------------------------------------------------------------------------- */
type DemoEvent = Omit<SiteEvent, "host"> & { hostId: string }
const demoEvents: DemoEvent[] = [
  {
    id: "beginner-yoga",
    title: "יוגה למתחילים",
    location: "סטודיו שקד, הרצליה",
    area: "הרצליה",
    dates: { month: 1, from: 14 },
    time: "18:30",
    image: asset("hd/about-mat.jpg"),
    price: 90,
    about: "שיעור פתיחה רגוע למי שרוצה להתחיל לתרגל יוגה. נלמד תנוחות בסיס, נשימה נכונה והרפיה, בקצב איטי ועם התאמות אישיות. מזרנים וציוד עזר יחכו בסטודיו.",
    hostId: "tamar-golan",
  },
  {
    id: "kinneret-sunset",
    title: "מדיטציית שקיעה בכנרת",
    location: "חוף צמח, כנרת",
    area: "כנרת",
    dates: { month: 1, from: 22 },
    time: "16:45",
    image: asset("hd/about-nature.jpg"),
    price: 80,
    about: "מדיטציה מודרכת על שפת הכנרת בשעת השקיעה. נתחיל בהליכה שקטה לאורך החוף, נשב לתרגול נשימה ונסיים בכמה דקות של שקט מול המים. כדאי להביא שמיכה או כרית ישיבה.",
    hostId: "noa-levi",
  },
  {
    id: "mindful-weaving",
    title: "סדנת אריגה מודעת",
    location: "סטודיו נול, ירושלים",
    area: "ירושלים",
    dates: { month: 1, from: 28 },
    time: "10:00",
    image: asset("hd/19244.jpg"),
    price: 260,
    about: "סדנת אריגה על נול שולחני, כתרגול של קשב ונוכחות. כל משתתף יארוג פיסה קטנה משלו ויקח אותה הביתה. כל החומרים כלולים ואין צורך בניסיון קודם.",
    hostId: "ron-almog",
  },
  {
    id: "handstand-workshop",
    title: "סדנת עמידות ידיים",
    location: "סטודיו אור, תל אביב",
    area: "תל אביב",
    dates: { month: 2, from: 5 },
    time: "11:00",
    image: asset("hd/6d380.jpg"),
    price: 180,
    about: "סדנה ממוקדת לבניית עמידת ידיים בטוחה: חיזוק כתפיים ומרכז הגוף, עבודה ליד הקיר ותרגילי איזון. מתאימה למתרגלים עם ניסיון בסיסי ביוגה.",
    hostId: "tamar-golan",
  },
  {
    id: "community-circle",
    title: "מעגל שיתוף וחיבור",
    location: "בית העם, ירושלים",
    area: "ירושלים",
    dates: { month: 2, from: 12 },
    time: "20:00",
    image: asset("hd/089e8.jpg"),
    price: 60,
    about: "ערב קהילתי חם של שיחה, הקשבה ושיתוף באווירה אינטימית. נפתח בתרגול נשימה קצר, נמשיך במעגל שיחה מונחה ונסיים בתה וכיבוד קל.",
    hostId: "maya-cohen",
  },
  {
    id: "breath-imagery",
    title: "נשימה ודמיון מודרך",
    location: "מרכז אננדה, תל אביב",
    area: "תל אביב",
    dates: { month: 2, from: 19 },
    time: "19:00",
    image: asset("hd/2af54.jpg"),
    price: 110,
    about: "ערב של תרגילי נשימה ודמיון מודרך להפחתת מתחים ולשינה טובה יותר. נתרגל בשכיבה, בקצב נינוח, עם כלים פשוטים שאפשר לקחת הביתה לתרגול יומי.",
    hostId: "noa-levi",
  },
  {
    id: "desert-tea-retreat",
    title: "ריטריט תה ושקט במדבר",
    location: "ערד",
    area: "ערד",
    dates: { month: 3, from: 5, to: 7 },
    image: asset("hd/71e6d.jpg"),
    price: 1350,
    about: "סופשבוע של שקט במדבר: טקסי תה בזריחה, מדיטציה בישיבה ובהליכה, וערבים סביב האש. הלינה בבקתות מדבר פשוטות והארוחות צמחוניות.",
    hostId: "uri-shahar",
  },
  {
    id: "arava-meditation",
    title: "ריטריט מדיטציה בערבה",
    location: "צוקים, ערבה",
    area: "ערבה",
    dates: { month: 3, from: 19, to: 21 },
    image: asset("hd/80ed4.jpg"),
    price: 1750,
    about: "שלושה ימים של תרגול מדיטציה מול נופי הערבה: ישיבות בוקר וערב, הנחיה אישית קצרה וזמן חופשי להליכות במדבר. מתאים למתחילים ולמתרגלים.",
    hostId: "daniel-aviram",
  },
  {
    id: "carmel-yoga-writing",
    title: "יוגה וכתיבה בכרמל",
    location: "עין הוד, כרמל",
    area: "כרמל",
    dates: { month: 4, from: 2, to: 4 },
    image: asset("hd/about-olive.jpg"),
    price: 1650,
    about: "ריטריט שמשלב תרגול יוגה בוקר עם סדנאות כתיבה אישית בין עצי הזית של הכרמל. נכתוב, נתרגל ונשתף בקבוצה קטנה ותומכת. אין צורך בניסיון קודם בכתיבה.",
    hostId: "yael-barak",
  },
]
for (const { hostId, ...event } of demoEvents) events[event.id] = { ...event, host: hosts[hostId] }

/* Home page sections, in display order. */
export const featuredIds = ["yoga-by-the-sea", "yoga-among-olives", "crater-sunrise"]
export const upcomingIds = [
  "sound-meditation",
  "desert-vipassana",
  "galilee-yoga-retreat",
  // Demo events (see DEMO EVENTS above).
  "beginner-yoga",
  "kinneret-sunset",
  "mindful-weaving",
  "handstand-workshop",
  "community-circle",
  "breath-imagery",
]
export const selectedRetreatIds = [
  "nature-connection",
  "galilee-yoga-retreat",
  "desert-vipassana",
  // Demo events (see DEMO EVENTS above).
  "desert-tea-retreat",
  "arava-meditation",
  "carmel-yoga-writing",
  // The other retreats on the site.
  "crater-sunrise",
  "yoga-among-olives",
]

export const byIds = (ids: string[]) => ids.map((id) => events[id])

/* Full collections behind each "הצג הכל" (listing pages), derived from the same data — no separate lists.
   Order: the home section's items first, in their order, then the rest of the collection in data order. */
const leadWith = (lead: string[], pool: SiteEvent[]) => {
  const rank = (e: SiteEvent) => (lead.includes(e.id) ? lead.indexOf(e.id) : lead.length)
  // Stable sort: lead items in their section order, everything else keeps data order.
  return [...pool].sort((a, b) => rank(a) - rank(b))
}

/** Events the site presents as retreats: the retreat carousel and the selected-retreats rail. */
const retreatIds = new Set([...featuredIds, ...selectedRetreatIds])

export const listings = {
  events: {
    title: "אירועים וסדנאות",
    emptyText: "אין כרגע אירועים להצגה",
    items: () => leadWith(upcomingIds, Object.values(events)),
  },
  retreats: {
    title: "ריטריטים",
    emptyText: "אין כרגע ריטריטים להצגה",
    items: () => leadWith(selectedRetreatIds, Object.values(events).filter((e) => retreatIds.has(e.id))),
  },
}

export type ListingId = keyof typeof listings

export const listingHref = (id: ListingId) => `#/${id}`

export const regionHref = (id: string) => `#/region/${id}`

export const hostHref = (id: string) => `#/host/${id}`
export const hostEventsHref = (id: string) => `#/host/${id}/events`

/** Every event run by this organizer, in data order (callers sort by date). */
export const eventsByHost = (hostId: string) => Object.values(events).filter((e) => e.host?.id === hostId)

export const eventHref = (id: string) => `#/event/${id}`

/** Path of the static share page for an event (has its own link-preview tags; opens the event page). */
export const sharePath = (id: string) => `e/${id}/`

/** "₪120" (or "חינם" for 0); null when the event has no valid price, so nothing is shown. */
export function priceLabel(e: SiteEvent): string | null {
  const p = e.price
  if (typeof p !== "number" || !Number.isFinite(p) || p < 0) return null
  return p === 0 ? "חינם" : `₪${p.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
}

/** Compact badge text, e.g. "19 באפר׳ · 19:30"; null when the event has no valid date. */
export function badgeLabel(e: SiteEvent, includeTime = true): string | null {
  const date = formatEventDates(e.dates, "short")
  if (!date) return null
  return includeTime && e.time ? `${date} · ${e.time}` : date
}

/** Splits "<venue>, <area>" into its parts; a bare area has no venue line. */
export function splitLocation(location: string): { primary: string; secondary?: string } {
  const i = location.indexOf(",")
  if (i === -1) return { primary: location }
  return { primary: location.slice(0, i).trim(), secondary: location.slice(i + 1).trim() }
}

/** Other events in the same area, or every other event when the area has none. */
export function relatedEvents(current: SiteEvent): { sameArea: boolean; items: SiteEvent[] } {
  const others = Object.values(events).filter((e) => e.id !== current.id)
  const same = others.filter((e) => e.area === current.area)
  return same.length > 0 ? { sameArea: true, items: same } : { sameArea: false, items: others }
}

/* ---------- Instructor expertise (directory) ---------- */

/** Expertise labels the directory can filter by, in display order. */
export const expertiseTags = ["יוגה", "מדיטציה", "נשימה", "תנועה", "סדנאות", "ריטריטים"] as const
export type ExpertiseTag = (typeof expertiseTags)[number]

/** Words in an instructor's own description or their activities' names that state each area. */
const expertiseWords: Record<ExpertiseTag, RegExp> = {
  יוגה: /יוגה/,
  מדיטציה: /מדיטצי|ויפאסנה/,
  נשימה: /נשימ/,
  תנועה: /תנועה/,
  סדנאות: /סדנ/,
  ריטריטים: /ריטריט/,
}

/**
 * An instructor's areas of expertise: the explicit `expertise` when given; otherwise only what the data states —
 * their professional line (bio) and their activities' titles / subtitles, plus "ריטריטים" when they run one of the
 * site's retreats.
 */
export function hostExpertise(host: Host): ExpertiseTag[] {
  if (host.expertise) return expertiseTags.filter((t) => host.expertise!.includes(t))
  const activities = eventsByHost(host.id)
  const text = [host.bio ?? "", ...activities.flatMap((e) => [e.title, e.subtitle ?? ""])].join(" ")
  return expertiseTags.filter(
    (t) => expertiseWords[t].test(text) || (t === "ריטריטים" && activities.some((e) => retreatIds.has(e.id))),
  )
}

export const hostsHref = "#/hosts"
