import type { Meta, StoryObj } from "@storybook/react-vite"
import { byPrefix } from "../tokens"

/** Every colour token from `src/index.css`, read live from the stylesheet. Use the token name as the Tailwind
 * suffix: `bg-page`, `text-ink-muted`, `border-line`, `bg-primary`… */
const meta = {
  title: "Foundations/Colors",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Warm Mediterranean neutrals, olive for actions, terracotta for accents. Olive (`primary`) is the single action colour; terracotta (`accent`) is for links and indicators, never filled buttons; `danger` only for errors.",
      },
    },
  },
} satisfies Meta
export default meta

export const Palette: StoryObj = {
  render: () => {
    const colors = byPrefix("color-")
    const groups = [...new Set(colors.map((c) => c.group))]
    return (
      <div className="flex flex-col gap-8">
        {groups.map((g) => (
          <section key={g}>
            <h2 className="text-heading font-bold text-ink">{g}</h2>
            <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
              {colors
                .filter((c) => c.group === g)
                .map((c) => (
                  <li
                    className="overflow-hidden rounded-card border border-line/60 bg-surface"
                    key={c.name}
                  >
                    <div
                      className="flex h-20 items-end p-2"
                      style={{ background: `var(--${c.name})` }}
                    >
                      <span
                        className="rounded-control bg-surface px-2 text-meta font-semibold text-ink"
                        dir="ltr"
                      >
                        {c.value}
                      </span>
                    </div>
                    <div className="p-2">
                      <code
                        className="text-meta font-semibold text-ink"
                        dir="ltr"
                      >
                        {c.name.replace("color-", "")}
                      </code>
                      {c.note && (
                        <p className="text-meta text-ink-muted">{c.note}</p>
                      )}
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    )
  },
}

const pairs: [string, string, string][] = [
  ["ink", "page", "Body text"],
  ["ink-muted", "page", "Secondary text"],
  ["ink-muted", "control", "Text on chips"],
  ["ink-subtle", "surface", "Placeholders (≥3:1)"],
  ["accent", "page", "Links"],
  ["danger", "surface", "Errors"],
  ["badge-ink", "badge", "Price badge"],
  ["ink", "card", "Text on cards"],
  ["footer-muted", "footer", "Footer links"],
]

/** WCAG contrast of the pairs the site actually uses, computed from the live token values. `ink-subtle` is below
 * 4.5:1 on purpose — placeholders only — so axe flags that one sample. */
export const Contrast: StoryObj = {
  parameters: {
    a11y: {
      config: {
        rules: [{ id: "color-contrast", selector: "*:not(.sample-subtle)" }],
      },
    },
  },
  render: () => {
    const css = getComputedStyle(document.documentElement)
    const hex = (n: string) => css.getPropertyValue(`--color-${n}`).trim()
    const lum = (h: string) => {
      const n = parseInt(h.replace("#", ""), 16)
      const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    }
    const ratio = (a: string, b: string) => {
      const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p)
      return (x + 0.05) / (y + 0.05)
    }
    return (
      <table className="w-full max-w-reading text-body">
        <tbody>
          {[
            [
              "white",
              "primary",
              "Primary button label",
            ] as [string, string, string],
            ...pairs,
          ].map(([fg, bg, use]) => {
            const r =
              fg === "white" ? 1.05 / (lum(hex(bg)) + 0.05) : ratio(fg, bg)
            return (
              <tr className="border-b border-line" key={fg + bg}>
                <td className="py-2">
                  <span
                    className={`inline-flex h-10 items-center rounded-control px-4 font-semibold ${
                      fg === "ink-subtle" ? "sample-subtle" : ""
                    }`}
                    style={{
                      background: `var(--color-${bg})`,
                      color: fg === "white" ? "#fff" : `var(--color-${fg})`,
                    }}
                  >
                    אבג Aa
                  </span>
                </td>
                <td className="py-2 text-ink-muted" dir="ltr">
                  {fg} / {bg}
                </td>
                <td className="py-2">{use}</td>
                <td
                  className={`py-2 font-semibold ${
                    r >= 4.5 ? "text-success" : "text-warning"
                  }`}
                >
                  {r.toFixed(1)}:1
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    )
  },
}
