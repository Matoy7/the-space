import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import { CategoryStrip } from "../../SiteHeader"

/** Phone category circles (`CategoryStrip`, `src/SiteHeader.tsx`), single selection, scrolls sideways. From 768px
 * the categories live in the header nav instead (the strip hides). */
const meta = {
  title: "Navigation/Category circles",
  component: CategoryStrip,
  globals: { viewport: { value: "phone" } },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CategoryStrip>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const item = within(canvasElement).getByRole("button", { name: "מדיטציה" })
    await userEvent.click(item)
    await expect(item).toHaveAttribute("aria-pressed", "true")
  },
}
