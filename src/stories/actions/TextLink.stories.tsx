import type { Meta, StoryObj } from "@storybook/react-vite"
import { ChevronDownIcon, ChevronForwardIcon } from "../../icons"
import { textLinkClass } from "../../ui"

/** Accent text action — `textLinkClass`: "הצג הכל", "להמשך קריאה", "פתיחה במפות". 40px touch height; its padding is
 * pulled into the edge (`-me-2` / `-ms-2`) so the text lines up with the content. */
const meta = { title: "Buttons & Actions/Text link" } satisfies Meta
export default meta

export const Default: StoryObj = {
  parameters: {
    pseudo: {
      hover: [".is-hover"],
      active: [".is-active"],
      focusVisible: [".is-focus"],
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <a className={textLinkClass} href="#/events">
        הצג הכל
      </a>
      <button className={textLinkClass} type="button">
        להמשך קריאה
        <ChevronDownIcon size={16} />
      </button>
      <a className={textLinkClass} href="#/region/north">
        לכל הפעילויות באזור
        <ChevronForwardIcon size={16} />
      </a>
      <span className="text-meta text-ink-muted">states:</span>
      {["is-hover", "is-active", "is-focus"].map((s) => (
        <a className={`${textLinkClass} ${s}`} href="#/events" key={s}>
          {s.replace("is-", "")}
        </a>
      ))}
    </div>
  ),
}
