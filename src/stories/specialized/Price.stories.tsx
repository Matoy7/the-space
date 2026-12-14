import type { Meta, StoryObj } from "@storybook/react-vite"
import { EventDate, PricePill } from "../../EventCard"
import { events, type SiteEvent } from "../../data"

/**
 * Price badge (`PricePill`) and date line (`EventDate`) from `src/EventCard.tsx` — the metadata row of every card.
 * Price: olive-soft pill, ₪ amount or "חינם"; `large` on the desktop featured card. Date: calendar icon, short Hebrew
 * date, optional time, ranges for multi-day events.
 */
const meta = {
  title: "Specialized/Price & date",
  component: PricePill,
  argTypes: {
    event: { control: "select", options: Object.keys(events), mapping: events },
  },
  args: {
    event: "sound-meditation" as unknown as SiteEvent, // a key of the select control (mapped to the object)
    large: false,
  },
} satisfies Meta<typeof PricePill>
export default meta
type Story = StoryObj<typeof meta>

export const Price: Story = {}
export const Free: Story = {
  args: { event: { ...events["sound-meditation"], price: 0 } },
}
export const Large: Story = {
  args: { large: true },
  globals: { viewport: { value: "desktop" } },
}
export const HighPrice: Story = {
  args: { event: "arava-meditation" as unknown as SiteEvent },
}

export const Dates: StoryObj = {
  render: () => (
    <ul className="flex flex-col gap-2 text-ink">
      <li>
        <EventDate event={events["sound-meditation"]} />
      </li>
      <li>
        <EventDate event={events["sound-meditation"]} showTime={false} />
      </li>
      <li>
        <EventDate event={events["desert-tea-retreat"]} />
      </li>
      <li>
        <EventDate className="text-title" event={events["yoga-by-the-sea"]} />
      </li>
    </ul>
  ),
}
