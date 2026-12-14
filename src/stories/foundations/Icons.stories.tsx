import type { Meta, StoryObj } from "@storybook/react-vite"
import * as icons from "../../icons"

/** The site's icon set (`src/icons.tsx`): 24px grid, 1.75 stroke, `currentColor`. Size with the `size` prop.
 * Direction-aware pairs: `ChevronForwardIcon` points left (forward in RTL), `ChevronBackIcon` points right. */
const meta = {
  title: "Foundations/Icons",
  argTypes: {
    size: { control: { type: "range", min: 16, max: 48, step: 4 } },
    color: { control: "color" },
  },
  args: { size: 24, color: "#221e1b" },
} satisfies Meta<{ size: number; color: string }>
export default meta

export const All: StoryObj<{ size: number; color: string }> = {
  render: ({ size, color }) => (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4">
      {Object.entries(icons).map(([name, Icon]) => (
        <li
          className="flex flex-col items-center gap-2 rounded-card border border-line/60 bg-surface p-4"
          key={name}
        >
          <span style={{ color }}>
            <Icon size={size} />
          </span>
          <code className="text-meta text-ink-muted" dir="ltr">
            {name}
          </code>
        </li>
      ))}
    </ul>
  ),
}
