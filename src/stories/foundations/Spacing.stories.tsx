import type { Meta, StoryObj } from "@storybook/react-vite"

/** 8-point grid: Tailwind steps 2/4/6/8/12/16. 4px (step 1) only for optical pairs (label + value, icon + text). */
const meta = { title: "Foundations/Spacing" } satisfies Meta
export default meta

const steps = [
  { cls: "w-1", px: 4, use: "Optical pairs only" },
  { cls: "w-2", px: 8, use: "Icon gap, tight stacks" },
  { cls: "w-4", px: 16, use: "Page gutter · card padding · card gap (phone)" },
  { cls: "w-6", px: 24, use: "Card gap (lg) · sheet padding" },
  { cls: "w-8", px: 32, use: "Section gap (phone)" },
  { cls: "w-12", px: 48, use: "Section gap (lg) · page top (lg)" },
  { cls: "w-16", px: 64, use: "Page bottom (lg)" },
]

export const Scale: StoryObj = {
  render: () => (
    <ul className="flex flex-col gap-4">
      {steps.map((s) => (
        <li className="flex items-center gap-4" key={s.px}>
          <span className="w-12 text-meta font-semibold text-ink">
            {s.px}px
          </span>
          <span className={`h-6 rounded-sm bg-accent/70 ${s.cls}`} />
          <code className="w-12 text-meta text-ink-muted" dir="ltr">
            {s.cls.replace("w-", "")}
          </code>
          <span className="text-meta text-ink-muted">{s.use}</span>
        </li>
      ))}
    </ul>
  ),
}
