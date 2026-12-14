import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import {
  BellIcon,
  ChevronBackIcon,
  CloseIcon,
  FilterIcon,
  MenuIcon,
  ShareIcon,
  UserIcon,
} from "../../icons"
import { iconButtonClass } from "../../ui"

type Variant = "soft" | "ghost" | "bar" | "photo"
type Args = {
  variant: Variant
  label: string
  disabled: boolean
  onClick: () => void
}

/**
 * Round 44px icon button (the minimum touch target) — `iconButtonClass(variant, extra)` from `src/ui.tsx`.
 * Always give it an `aria-label`.
 * - **soft** on page / card / sheet backgrounds (filter, close)
 * - **ghost** quiet actions (back, bell)
 * - **bar** on the header bar, which is itself control-coloured (menu, profile)
 * - **photo** over images (event hero back / share)
 */
const meta = {
  title: "Buttons & Actions/Icon button",
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["soft", "ghost", "bar", "photo"],
    },
  },
  args: { variant: "soft", label: "סינון", disabled: false, onClick: fn() },
  render: ({ variant, label, disabled, onClick }) => (
    <button
      aria-label={label}
      className={iconButtonClass(variant)}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <FilterIcon />
    </button>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<Args>

export const Soft: Story = {}
export const Ghost: Story = { args: { variant: "ghost", label: "חזרה" } }
export const OnHeaderBar: Story = {
  args: { variant: "bar", label: "תפריט" },
  globals: { backgrounds: { value: "control" } },
}
export const OnPhoto: Story = {
  args: { variant: "photo", label: "שיתוף" },
  globals: { backgrounds: { value: "photo" } },
}
export const Disabled: Story = { args: { disabled: true } }

/** Each variant with the icons it carries on the site, and its forced hover / active / focus states. */
export const InUse: Story = {
  parameters: {
    pseudo: {
      hover: [".is-hover"],
      active: [".is-active"],
      focusVisible: [".is-focus"],
    },
  },
  render: () => {
    const rows: { v: Variant; bg: string; items: [string, typeof MenuIcon][] }[] =
      [
        {
          v: "soft",
          bg: "bg-page",
          items: [
            ["סינון", FilterIcon],
            ["סגירה", CloseIcon],
          ],
        },
        {
          v: "ghost",
          bg: "bg-page",
          items: [
            ["חזרה", ChevronBackIcon],
            ["התראות", BellIcon],
          ],
        },
        {
          v: "bar",
          bg: "bg-control",
          items: [
            ["תפריט", MenuIcon],
            ["פרופיל", UserIcon],
          ],
        },
        {
          v: "photo",
          bg: "bg-hero",
          items: [
            ["חזרה", ChevronBackIcon],
            ["שיתוף", ShareIcon],
          ],
        },
      ]
    return (
      <div className="flex flex-col gap-4">
        {rows.map((r) => {
          const First = r.items[0][1]
          return (
            <div
              className={`flex items-center gap-4 rounded-card p-4 ${r.bg}`}
              key={r.v}
            >
              <code
                className={`w-16 text-meta ${
                  r.v === "photo" ? "text-white" : "text-ink-muted"
                }`}
                dir="ltr"
              >
                {r.v}
              </code>
              {r.items.map(([label, Icon]) => (
                <button
                  aria-label={label}
                  className={iconButtonClass(r.v)}
                  key={label}
                  type="button"
                >
                  <Icon />
                </button>
              ))}
              {["is-hover", "is-active", "is-focus"].map((s) => (
                <button
                  aria-label={s}
                  className={`${iconButtonClass(r.v)} ${s}`}
                  key={s}
                  type="button"
                >
                  <First />
                </button>
              ))}
            </div>
          )
        })}
      </div>
    )
  },
}
