import type { Meta, StoryObj } from "@storybook/react-vite"
import Logo from "../../Logo"

/** The brand mark (`public/assets/logo.svg`) and its ivory copy for dark backgrounds. Size it by height. */
const meta = {
  title: "Foundations/Logo",
  component: Logo,
  args: { className: "h-24", light: false },
} satisfies Meta<typeof Logo>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
/** Header sizes: 84px desktop, 58px phone. */
export const HeaderSizes: Story = {
  render: () => (
    <div className="flex items-end gap-8">
      <Logo className="h-[84px]" />
      <Logo className="h-[58px]" />
    </div>
  ),
}
export const Light: Story = {
  args: { light: true, className: "h-28" },
  globals: { backgrounds: { value: "footer" } },
}
