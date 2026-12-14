import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import LocationSheet from "../../LocationSheet"

/**
 * Location picker (`src/LocationSheet.tsx`): bottom sheet with a snapping wheel selector.
 * **Not used in the app at the moment** — its opener (the header location pill) was removed. Kept here so it is not
 * rebuilt by accident; remove it or wire it back in.
 */
const meta = {
  title: "Feedback & Overlays/Location sheet (unused)",
  component: LocationSheet,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "phone" } },
  args: {
    open: true,
    locations: [
      "תל אביב",
      "ירושלים",
      "חיפה",
      "גליל עליון",
      "כנרת",
      "מדבר יהודה",
      "מצפה רמון",
    ],
    selected: "כנרת",
    onClose: fn(),
    onConfirm: fn(),
    returnFocusTo: { current: null },
  },
} satisfies Meta<typeof LocationSheet>
export default meta
export const Open: StoryObj<typeof meta> = {}
