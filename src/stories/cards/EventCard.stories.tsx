import type { Meta, StoryObj } from "@storybook/react-vite"
import EventCard from "../../EventCard"
import { events, upcomingIds, type SiteEvent } from "../../data"
import { railItem } from "../../Rail"

const eventOptions = Object.keys(events)

/**
 * The experience card (`src/EventCard.tsx`) — one component, four controlled variants:
 * - **featured**: the home hero slide (title and location over the photo, 8:3 on desktop)
 * - **rail**: carousels (home rows, related events); fills a `railItem` slot
 * - **list**: listing grids (1 / 2 / 3 columns)
 * - **row**: horizontal, on the instructor page
 * The whole card is one link to the event page (the title's link is stretched over the card). Photo 3:2, date + price
 * row, title (H3), location. Hover raises the shadow.
 */
const meta = {
  title: "Cards/Event card",
  component: EventCard,
  argTypes: {
    event: {
      control: "select",
      options: eventOptions,
      mapping: events,
      description: "Any event from src/data.ts",
    },
    size: {
      control: "inline-radio",
      options: ["featured", "rail", "list", "row"],
    },
  },
  args: {
    event: "sound-meditation" as unknown as SiteEvent, // a key of the select control (mapped to the object)
    size: "rail",
  },
  decorators: [
    (Story, { args }) => (
      <div
        className={
          args.size === "rail"
            ? "w-64"
            : args.size === "row"
              ? "max-w-[480px]"
              : args.size === "list"
                ? "max-w-[320px]"
                : "max-w-[960px]"
        }
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EventCard>
export default meta
type Story = StoryObj<typeof meta>

export const Rail: Story = {}
export const List: Story = {
  args: { size: "list", event: "galilee-yoga-retreat" as unknown as SiteEvent },
}
export const Row: Story = {
  args: { size: "row", event: "kinneret-sunset" as unknown as SiteEvent },
}
/** Home hero slide. Desktop shows the wide 8:3 crop with the per-image focal point. */
export const Featured: Story = {
  args: { size: "featured", event: "yoga-by-the-sea" as unknown as SiteEvent },
}
export const Hover: Story = { parameters: { pseudo: { hover: true } } }
export const KeyboardFocus: Story = {
  parameters: { pseudo: { focusVisible: true } },
}
/** Multi-day retreat: date range, no time. */
export const DateRange: Story = {
  args: { event: "desert-tea-retreat" as unknown as SiteEvent },
}
/** Edge case: a very long title wraps; the card body keeps its minimum height so a row stays even. */
export const LongTitle: Story = {
  args: {
    event: {
      ...events["mindful-weaving"],
      title: "סדנת אריגה מודעת על נול שולחני — יום שלם של קשב, צבע וחומר",
    },
  },
}
/** Edge case: no photo yet — the sand placeholder holds the 3:2 frame. */
export const NoImage: Story = {
  args: { event: { ...events["breath-imagery"], image: "" } },
}

/** Several rail cards side by side, as in a carousel view (equal heights). */
export const InARow: Story = {
  decorators: [],
  render: () => (
    <ul className="flex gap-4">
      {upcomingIds.slice(0, 3).map((id) => (
        <li className={railItem} key={id}>
          <EventCard event={events[id]} size="rail" />
        </li>
      ))}
    </ul>
  ),
}
