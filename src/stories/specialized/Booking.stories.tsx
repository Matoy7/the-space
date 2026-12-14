import type { Meta, StoryObj } from "@storybook/react-vite"
import { events, priceLabel, splitLocation } from "../../data"
import { formatEventDates } from "../../dates"
import { DetailRow, HostRow } from "../../EventPage"
import { CalendarIcon, MapPinIcon, TagIcon } from "../../icons"
import { RegisterButton, textLinkClass } from "../../ui"

/**
 * Booking building blocks of the event page (`src/EventPage.tsx`): detail rows (date, place, price — each with an
 * icon circle and an optional text action), the host row and the register button. The full page, with its fixed
 * registration bar, is under Pages → Event.
 */
const meta = { title: "Specialized/Booking" } satisfies Meta
export default meta
type Story = StoryObj
const e = events["galilee-yoga-retreat"]
const place = splitLocation(e.location)

export const DetailRows: Story = {
  render: () => (
    <ul className="max-w-reading divide-y divide-line">
      <DetailRow
        icon={<CalendarIcon />}
        primary={formatEventDates(e.dates, "long") ?? ""}
        secondary={e.time}
      />
      <DetailRow
        action={
          <a
            className={`-me-2 ${textLinkClass}`}
            href="#"
            onClick={(ev) => ev.preventDefault()}
          >
            פתיחה במפות
          </a>
        }
        icon={<MapPinIcon />}
        primary={place.primary}
        secondary={place.secondary}
      />
      <DetailRow
        icon={<TagIcon />}
        primary={priceLabel(e) ?? ""}
        secondary="למשתתף"
      />
    </ul>
  ),
}
export const Host: Story = {
  render: () =>
    e.host ? (
      <div className="max-w-reading">
        <HostRow host={e.host} />
      </div>
    ) : (
      <p>—</p>
    ),
}
export const Register: Story = {
  render: () => (
    <RegisterButton event={{ ...e, registrationUrl: "https://example.com" }} />
  ),
}
