import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import FeaturedCarousel from "../../FeaturedCarousel"
import { byIds, featuredIds } from "../../data"

/**
 * Home hero (`src/FeaturedCarousel.tsx`): featured cards that crossfade (900ms) every 2.5s, with dots. Swipe or tap a
 * dot to change slide; a long press pauses; autoplay stops for reduced-motion users.
 */
const meta = {
  title: "Cards/Featured carousel",
  component: FeaturedCarousel,
  args: { slides: byIds(featuredIds) },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="py-4 lg:mx-auto lg:max-w-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FeaturedCarousel>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Desktop: Story = { globals: { viewport: { value: "desktop" } } }
export const SingleSlide: Story = {
  args: { slides: byIds(featuredIds.slice(0, 1)) },
}
/** Tapping the second dot shows the second slide. */
export const DotNavigation: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    const dot = c.getByRole("button", { name: /מעבר לשקופית 2/ })
    await userEvent.click(dot)
    await expect(dot).toHaveAttribute("aria-current", "true")
  },
}
