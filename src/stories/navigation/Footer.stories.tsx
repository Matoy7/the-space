import type { Meta, StoryObj } from "@storybook/react-vite"
import SiteFooter from "../../SiteFooter"

/**
 * Site footer (`src/SiteFooter.tsx`), on every page: deep brown band with ivory type, the ivory logo with tagline and
 * description, then three link groups. Desktop: brand column + divider + three columns; tablet: brand above three
 * columns; phone: groups two per row with 40px tap targets. `barInset` extends it past the event page's fixed
 * registration bar.
 */
const meta = {
  title: "Navigation/Footer",
  component: SiteFooter,
  parameters: { layout: "fullscreen" },
  args: { barInset: false },
} satisfies Meta<typeof SiteFooter>
export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = { globals: { viewport: { value: "desktop" } } }
export const Tablet: Story = { globals: { viewport: { value: "tablet" } } }
export const Phone: Story = { globals: { viewport: { value: "phone" } } }
export const LinkStates: Story = {
  globals: { viewport: { value: "desktop" } },
  parameters: {
    pseudo: {
      hover: ["nav section:first-child li:first-child > *"],
      focusVisible: ["nav section:nth-child(2) li:first-child > *"],
    },
  },
}
