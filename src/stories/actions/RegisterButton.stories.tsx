import type { Meta, StoryObj } from "@storybook/react-vite"
import { events } from "../../data"
import { RegisterButton } from "../../ui"

const base = events["yoga-by-the-sea"]

/**
 * Registration action for one event (`RegisterButton`, `src/ui.tsx`): a primary link when registration is open,
 * otherwise a disabled button whose label says why. The state comes from the event data (`registrationState`).
 */
const meta = {
  title: "Buttons & Actions/Register button",
  component: RegisterButton,
  args: { event: base },
} satisfies Meta<typeof RegisterButton>
export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {
  args: { event: { ...base, registrationUrl: "https://example.com/register" } },
}
export const NotOpenYet: Story = {
  args: { event: { ...base, registrationUrl: undefined } },
}
export const Closed: Story = {
  args: { event: { ...base, registrationStatus: "closed" } },
}
export const Full: Story = {
  args: { event: { ...base, registrationStatus: "full" } },
}
