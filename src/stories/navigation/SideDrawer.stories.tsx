import type { Meta, StoryObj } from "@storybook/react-vite"
import { useRef, useState } from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import SideDrawer from "../../SideDrawer"
import { buttonClass } from "../../ui"

/**
 * Phone navigation drawer (`src/SideDrawer.tsx`), opened by the header's menu button below 768px. Slides in from the
 * right (RTL start), traps focus, closes on Escape, the scrim or the close button, and returns focus to the opener.
 * "בקרוב" marks entries that have no page yet.
 */
const meta = {
  title: "Navigation/Mobile drawer",
  component: SideDrawer,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "phone" } },
  args: {
    open: true,
    onClose: fn(),
    current: "home",
    returnFocusTo: { current: null },
  },
  argTypes: {
    current: {
      control: "select",
      options: ["home", "about", "contact", "listing", "host", "hosts", "join"],
    },
  },
} satisfies Meta<typeof SideDrawer>
export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {}
export const OnContactPage: Story = { args: { current: "contact" } }

/** Open and close it for real: the opener gets focus back. */
export const Interactive: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    const opener = useRef<HTMLButtonElement>(null)
    return (
      <div className="p-4">
        <button
          className={buttonClass("secondary")}
          onClick={() => setOpen(true)}
          ref={opener}
          type="button"
        >
          פתח תפריט
        </button>
        <SideDrawer
          {...args}
          onClose={() => setOpen(false)}
          open={open}
          returnFocusTo={opener}
        />
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    const opener = c.getByRole("button", { name: "פתח תפריט" })
    await userEvent.click(opener)
    const dialog = await within(document.body).findByRole("dialog")
    await expect(dialog).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(opener).toHaveFocus())
  },
}
