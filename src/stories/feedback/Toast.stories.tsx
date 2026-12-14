import type { Meta, StoryObj } from "@storybook/react-vite"
import { Toast } from "../../ui"

/** Short confirmation (`Toast`, `src/ui.tsx`), announced to screen readers (`role="status"`). The event page shows
 * it for 2.2s above the registration bar after sharing ("הקישור הועתק"). */
const meta = {
  title: "Feedback & Overlays/Toast",
  component: Toast,
  args: { children: "הקישור הועתק" },
} satisfies Meta<typeof Toast>
export default meta
export const Default: StoryObj<typeof meta> = {}
