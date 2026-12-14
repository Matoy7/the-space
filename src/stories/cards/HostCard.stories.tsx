import type { Meta, StoryObj } from "@storybook/react-vite"
import { hosts, type Host } from "../../data"
import { HostCard } from "../../HostsPage"

/** Instructor card (`HostCard`, `src/HostsPage.tsx`): name, role, expertise tags, two-line bio and a profile link,
 * with the portrait on the left. Used in the instructors directory. */
const meta = {
  title: "Cards/Instructor card",
  component: HostCard,
  argTypes: {
    host: { control: "select", options: Object.keys(hosts), mapping: hosts },
  },
  args: { host: "noa-levi" as unknown as Host }, // a key of the select control (mapped to the object)
  decorators: [
    (Story) => (
      <div className="max-w-[480px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HostCard>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
/** Edge case: no portrait — initials stand in. */
export const NoPhoto: Story = {
  args: { host: { ...hosts["ron-almog"], photo: undefined } },
}
export const ManyTags: Story = {
  args: { tags: ["יוגה", "מדיטציה", "נשימה", "תנועה", "סדנאות", "ריטריטים"] },
}
