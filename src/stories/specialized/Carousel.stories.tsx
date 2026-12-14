import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"
import EventCard from "../../EventCard"
import Rail, { railItem } from "../../Rail"
import RegionCarousel from "../../RegionCarousel"
import { byIds, upcomingIds } from "../../data"

/**
 * Card carousel (`Rail` + `railItem`, `src/Rail.tsx`) used by every card row. Phones: 256px cards with the next one
 * peeking, native swipe with snap. Tablet: two whole cards per view; desktop: three. Mouse drag follows the pointer
 * and glides on with friction (no jump to a card edge); trackpad and keyboard (←/→ on the focused list) scroll it;
 * from 768px two dark round arrows move one view and dim at the ends. RTL: first card on the right, the left arrow
 * goes forward.
 */
const meta = {
  title: "Specialized/Carousel",
  component: Rail,
  parameters: { layout: "fullscreen" },
  args: { label: "אירועים קרובים", children: null },
  render: (args) => (
    <div className="py-4 lg:mx-auto lg:max-w-page">
      <Rail {...args}>
        {byIds(upcomingIds).map((e) => (
          <li className={railItem} key={e.id}>
            <EventCard event={e} size="rail" />
          </li>
        ))}
      </Rail>
    </div>
  ),
} satisfies Meta<typeof Rail>
export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    const next = await c.findByRole("button", { name: /הבאים/ })
    const back = await c.findByRole("button", { name: /הקודמים/ })
    await expect(back).toBeDisabled()
    await userEvent.click(next)
    await waitFor(() => expect(back).toBeEnabled())
  },
}
export const Tablet: Story = { globals: { viewport: { value: "tablet" } } }
export const Phone: Story = { globals: { viewport: { value: "phone" } } }
/** Arrow hover and keyboard focus. */
export const ArrowStates: Story = {
  globals: { viewport: { value: "desktop" } },
  parameters: {
    pseudo: {
      hover: ["button[aria-label$='הבאים']"],
      focusVisible: ["button[aria-label$='הקודמים']"],
    },
  },
}
/** Few cards: when everything fits, the arrows are not shown. */
export const FitsWithoutScrolling: Story = {
  globals: { viewport: { value: "desktop" } },
  render: (args) => (
    <div className="py-4 lg:mx-auto lg:max-w-page">
      <Rail {...args}>
        {byIds(upcomingIds.slice(0, 2)).map((e) => (
          <li className={railItem} key={e.id}>
            <EventCard event={e} size="rail" />
          </li>
        ))}
      </Rail>
    </div>
  ),
}
/** The home "פעילויות לפי אזור" row: region cards in the same carousel. */
export const Regions: Story = {
  render: () => (
    <div className="py-4 lg:mx-auto lg:max-w-page">
      <RegionCarousel />
    </div>
  ),
}
