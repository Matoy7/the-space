import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { expect, userEvent, within } from "storybook/test"
import { buttonClass } from "../../ui"

type Args = {
  variant: "primary" | "secondary"
  size: "md" | "sm"
  label: string
  disabled: boolean
  onClick: () => void
}

/**
 * Pill button — `buttonClass(variant, size, extra)` from `src/ui.tsx`, applied to a `<button>` or `<a>`.
 * - **primary** (olive): the one main action of a view — register, send, apply filters, show results.
 * - **secondary** (control fill): supporting actions — load more, clear, see all.
 * - **md** 48px (default) · **sm** 40px.
 * States: hover/active darken one step, focus-visible shows the 2px accent ring, disabled = 50% and no press.
 */
const meta = {
  title: "Buttons & Actions/Button",
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary"],
      description: "Visual weight",
      table: { defaultValue: { summary: "primary" } },
    },
    size: {
      control: "inline-radio",
      options: ["md", "sm"],
      description: "md 48px · sm 40px",
      table: { defaultValue: { summary: "md" } },
    },
    label: { control: "text" },
    disabled: { control: "boolean" },
  },
  args: {
    variant: "primary",
    size: "md",
    label: "להרשמה",
    disabled: false,
    onClick: fn(),
  },
  render: ({ variant, size, label, disabled, onClick }) => (
    <button
      className={buttonClass(variant, size)}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {label}
    </button>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<Args>

export const Primary: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button"))
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  },
}
export const Secondary: Story = {
  args: { variant: "secondary", label: "טעינת אירועים נוספים" },
}
export const Small: Story = {
  args: { variant: "secondary", size: "sm", label: "ניקוי הכל" },
}
export const Disabled: Story = {
  args: { disabled: true, label: "הרשמה בקרוב" },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button"), {
      pointerEventsCheck: 0,
    })
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}
/** Long Hebrew label: the button grows; labels never wrap. */
export const LongLabel: Story = { args: { label: "כל האירועים של נועה לוי" } }

/** Every variant × state. Hover, active and focus are forced with the pseudo-states addon on the real classes. */
export const States: Story = {
  parameters: {
    pseudo: {
      hover: [".is-hover"],
      active: [".is-active"],
      focusVisible: [".is-focus"],
    },
  },
  render: () => (
    <table className="text-meta text-ink-muted">
      <thead>
        <tr>
          {["Variant", "Default", "Hover", "Active", "Focus", "Disabled"].map(
            (h) => (
              <th className="px-2 pb-2 text-start font-semibold" key={h}>
                {h}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody>
        {(["primary", "secondary"] as const).flatMap((v) =>
          (["md", "sm"] as const).map((s) => (
            <tr key={v + s}>
              <td className="px-2 py-2 font-semibold" dir="ltr">
                {v} · {s}
              </td>
              {["", "is-hover", "is-active", "is-focus", "disabled"].map(
                (st) => (
                  <td className="px-2 py-2" key={st}>
                    <button
                      className={`${buttonClass(v, s)} ${st}`}
                      disabled={st === "disabled"}
                      type="button"
                    >
                      {v === "primary" ? "להרשמה" : "ניקוי"}
                    </button>
                  </td>
                ),
              )}
            </tr>
          )),
        )}
      </tbody>
    </table>
  ),
}

/** The same classes on a link (`<a>`), e.g. the registration link and "יצירת קשר". */
export const AsLink: Story = {
  render: () => (
    <a className={buttonClass("primary", "md", "px-8")} href="#/contact">
      יצירת קשר
    </a>
  ),
}
