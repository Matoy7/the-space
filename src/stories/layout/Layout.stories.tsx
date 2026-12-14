import type { Meta, StoryObj } from "@storybook/react-vite"
import { byIds, upcomingIds } from "../../data"
import { EventListPage } from "../../ListingPage"
import { PageHero, Photo, SectionHeader } from "../../ui"

/**
 * Layout system: one desktop column for every page — `max-w-page` 992px (960px content + 16px gutters), full-bleed
 * blocks inside it `max-w-content` 960px, forms and long text `max-w-reading` 640px. 16px page gutter everywhere.
 * Section rhythm: 32px between sections (48px from lg); heading → content 16px.
 */
const meta = {
  title: "Layout/Containers & sections",
  parameters: { layout: "fullscreen" },
} satisfies Meta
export default meta
type Story = StoryObj

export const Containers: Story = {
  globals: { viewport: { value: "desktop" } },
  render: () => (
    <div className="flex flex-col gap-4 py-8">
      {[
        ["max-w-page", "992px — page column (with its 16px gutters)"],
        ["max-w-content", "960px — content: heroes, panels, rows"],
        ["max-w-reading", "640px — forms, sheets, long text"],
      ].map(([cls, label]) => (
        <div className={`mx-auto w-full ${cls}`} key={cls}>
          <div className="rounded-card bg-control px-4 py-4 text-meta text-ink">
            <code className="font-semibold" dir="ltr">
              {cls}
            </code>{" "}
            · {label}
          </div>
        </div>
      ))}
    </div>
  ),
}

/** Section header (`SectionHeader`, `src/ui.tsx`): H2 with the accent "הצג הכל" link. */
export const SectionHeading: Story = {
  render: () => (
    <div className="flex max-w-page flex-col gap-8 py-8">
      <SectionHeader actionHref="#/events" title="אירועים קרובים" />
    </div>
  ),
}

/** Page hero (`PageHero`, `src/ui.tsx`): 176px / 256px (lg) photo block with the page title. */
export const PageHeroBlock: Story = {
  render: () => (
    <div className="py-4 lg:mx-auto lg:max-w-page">
      <PageHero
        photo={
          <Photo
            alt=""
            className="absolute inset-0 size-full object-cover"
            src={`${import.meta.env.BASE_URL}assets/retreat-galilee.jpg`}
          />
        }
        subtitle="הציגו את העשייה שלכם והגיעו לאנשים שמחפשים את החוויה שאתם מציעים."
        title="מצטרפים למרחב"
      />
    </div>
  ),
}

/** Listing grid (`EventListPage`, `src/ListingPage.tsx`): 1 → 2 (md) → 3 (lg) columns of list cards, filters, count,
 * "load more". */
export const ListingGrid: Story = {
  render: () => (
    <EventListPage
      emptyText="אין כרגע אירועים"
      items={byIds(upcomingIds)}
      onBack={() => {}}
      title="כל האירועים"
    />
  ),
}
export const ListingEmpty: Story = {
  render: () => (
    <EventListPage
      emptyText="אין כרגע אירועים באזור הזה"
      items={[]}
      onBack={() => {}}
      title="ירושלים"
    />
  ),
}
