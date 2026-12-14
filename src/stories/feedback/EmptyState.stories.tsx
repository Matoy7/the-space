import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { EmptyState, buttonClass } from "../../ui"

/** No-results block (`EmptyState`, `src/ui.tsx`) with an optional secondary action — listings, instructor search, an
 * instructor without upcoming events. */
const meta = {
  title: "Feedback & Overlays/Empty state",
  component: EmptyState,
  args: { text: "אין כרגע אירועים קרובים" },
} satisfies Meta<typeof EmptyState>
export default meta
type Story = StoryObj<typeof meta>

export const TextOnly: Story = {}
export const WithAction: Story = {
  args: {
    text: "אין תוצאות שמתאימות לבחירה",
    action: (
      <button
        className={buttonClass("secondary", "sm")}
        onClick={fn()}
        type="button"
      >
        ניקוי הכל
      </button>
    ),
  },
}
