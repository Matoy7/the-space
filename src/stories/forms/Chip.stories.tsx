import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { expect, userEvent, within } from "storybook/test"
import { expertiseTags } from "../../data"
import { chipClass, tagClass } from "../../ui"

/**
 * Selectable chip — `chipClass(selected)` (40px, selected = olive) — and static tag — `tagClass` (32px).
 * Chips filter (regions, dates, instructor expertise) and choose (join form expertise). Use radio semantics for single
 * choice (`role="radio"` + `aria-checked`) and toggle buttons for multi-select (`aria-pressed`).
 */
const meta = { title: "Forms & Inputs/Chips & tags" } satisfies Meta
export default meta
type Story = StoryObj

export const SingleChoice: Story = {
  render: function Render() {
    const options = ["כל האזורים", "צפון", "מרכז", "ירושלים", "דרום"]
    const [value, setValue] = useState(options[0])
    return (
      <div aria-label="אזור" className="flex flex-wrap gap-2" role="radiogroup">
        {options.map((o) => (
          <button
            aria-checked={value === o}
            className={chipClass(value === o)}
            key={o}
            onClick={() => setValue(o)}
            role="radio"
            type="button"
          >
            {o}
          </button>
        ))}
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole("radio", { name: "צפון" })
    await userEvent.click(chip)
    await expect(chip).toHaveAttribute("aria-checked", "true")
  },
}

export const MultiSelect: Story = {
  render: function Render() {
    const [on, setOn] = useState<string[]>(["יוגה"])
    return (
      <div className="flex flex-wrap gap-2">
        {expertiseTags.map((t) => (
          <button
            aria-pressed={on.includes(t)}
            className={chipClass(on.includes(t))}
            key={t}
            onClick={() =>
              setOn((s) =>
                s.includes(t) ? s.filter((x) => x !== t) : [...s, t],
              )
            }
            type="button"
          >
            {t}
          </button>
        ))}
      </div>
    )
  },
}

export const States: Story = {
  parameters: {
    pseudo: {
      hover: [".is-hover"],
      active: [".is-active"],
      focusVisible: [".is-focus"],
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <button className={chipClass(false)} type="button">
        רגיל
      </button>
      <button className={`${chipClass(false)} is-hover`} type="button">
        hover
      </button>
      <button className={`${chipClass(false)} is-active`} type="button">
        active
      </button>
      <button className={`${chipClass(false)} is-focus`} type="button">
        focus
      </button>
      <button className={chipClass(true)} type="button">
        נבחר
      </button>
    </div>
  ),
}

/** Static tags (instructor expertise on cards, "בקרוב" in the drawer). */
export const Tags: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {["יוגה", "מדיטציה", "נשימה"].map((t) => (
        <span className={tagClass} key={t}>
          {t}
        </span>
      ))}
      <span className={`${tagClass} text-ink-muted`}>בקרוב</span>
    </div>
  ),
}
