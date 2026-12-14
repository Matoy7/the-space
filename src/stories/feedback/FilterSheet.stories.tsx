import type { Meta, StoryObj } from "@storybook/react-vite"
import { useRef, useState } from "react"
import { expect, fn, userEvent, within } from "storybook/test"
import FilterSheet from "../../FilterSheet"
import { buttonClass } from "../../ui"

/**
 * Filters bottom sheet / dialog (`src/FilterSheet.tsx`) used by every listing: region chips, date chips and a date
 * range, free-only switch and a price slider. Edits a draft; "הצגת N תוצאות" applies it. 640px max on wide screens,
 * focus-trapped, closes on Escape, scrim or a downward drag.
 */
const meta = {
  title: "Feedback & Overlays/Filter sheet",
  component: FilterSheet,
  parameters: { layout: "fullscreen" },
  args: { open: true, onClose: fn(), returnFocusTo: { current: null } },
} satisfies Meta<typeof FilterSheet>
export default meta
type Story = StoryObj<typeof meta>

export const Phone: Story = { globals: { viewport: { value: "phone" } } }
export const Desktop: Story = { globals: { viewport: { value: "desktop" } } }

/** Choose a region: the chip becomes selected and the result count updates. */
export const SelectRegion: Story = {
  globals: { viewport: { value: "phone" } },
  play: async () => {
    const sheet = within(await within(document.body).findByRole("dialog"))
    const chip = sheet.getByRole("radio", { name: "צפון" })
    await userEvent.click(chip)
    await expect(chip).toHaveAttribute("aria-checked", "true")
  },
}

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
          סינון
        </button>
        <FilterSheet
          {...args}
          onClose={() => setOpen(false)}
          open={open}
          returnFocusTo={opener}
        />
      </div>
    )
  },
}
