import type { Meta, StoryObj } from "@storybook/react-vite"
import { byPrefix } from "../tokens"

/** Three radii and three elevations. Avatars and status dots are circles; everything else uses these. */
const meta = { title: "Foundations/Radius & shadows" } satisfies Meta
export default meta

const radii = [
  {
    cls: "rounded-card",
    use: "Every in-page box: cards, panels, heroes, images, fields (16px)",
  },
  {
    cls: "rounded-t-sheet",
    use: "Surfaces on a screen edge: sheets, footer, page panels (24px)",
  },
  {
    cls: "rounded-control",
    use: "Buttons, icon buttons, chips, tags, badges (pill)",
  },
]

export const Radius: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-6">
      {radii.map((r) => (
        <figure className="w-56" key={r.cls}>
          <div className={`h-24 border border-line bg-control ${r.cls}`} />
          <figcaption className="mt-2 text-meta text-ink-muted">
            <code className="font-semibold text-ink" dir="ltr">
              {r.cls}
            </code>
            <br />
            {r.use}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
}

const uses: Record<string, string> = {
  "shadow-card": "Resting cards, page heroes",
  "shadow-raised": "Card hover, featured card, floating carousel arrows",
  "shadow-bar": "Bars fixed to the bottom edge",
}

export const Shadows: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-8 p-4">
      {byPrefix("shadow-").map((s) => (
        <figure className="w-56" key={s.name}>
          <div className={`h-24 rounded-card bg-surface ${s.name}`} />
          <figcaption className="mt-4 text-meta text-ink-muted">
            <code className="font-semibold text-ink" dir="ltr">
              {s.name}
            </code>
            <br />
            {uses[s.name]}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
}
