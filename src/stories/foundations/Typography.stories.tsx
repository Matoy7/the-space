import type { Meta, StoryObj } from "@storybook/react-vite"
import { byPrefix } from "../tokens"

/** The type scale (Assistant, self-hosted) and the role each size plays. Nothing visible is smaller than 15px. */
const meta = { title: "Foundations/Typography" } satisfies Meta
export default meta

const roles: { cls: string; role: string; sample: string }[] = [
  {
    cls: "text-display-lg font-bold",
    role: "Hero / H1 (lg)",
    sample: "גלו חוויות שמחברות גוף ונפש",
  },
  { cls: "text-display font-bold", role: "Hero / H1", sample: "אודות המרחב" },
  {
    cls: "text-heading font-bold",
    role: "H2 · section",
    sample: "אירועים קרובים",
  },
  {
    cls: "text-title font-bold",
    role: "H3 · card / item title",
    sample: "יוגה מול הים",
  },
  {
    cls: "text-nav font-medium",
    role: "Desktop navigation",
    sample: "מדיטציה",
  },
  {
    cls: "text-body font-semibold",
    role: "H4 · label · button",
    sample: "להרשמה",
  },
  {
    cls: "text-body",
    role: "Body",
    sample: "סדנאות, ריטריטים וחוויות מיוחדות ברחבי הארץ.",
  },
  {
    cls: "text-meta text-ink-muted",
    role: "Secondary · metadata",
    sample: "19 באפר׳ · 19:30 · מרכז אננדה, תל אביב",
  },
  {
    cls: "text-meta font-semibold",
    role: "Field label · small button",
    sample: "שם מלא",
  },
]

export const Scale: StoryObj = {
  render: () => (
    <table className="w-full">
      <tbody>
        {roles.map((r) => (
          <tr className="border-b border-line align-baseline" key={r.cls}>
            <td className="w-56 py-4 text-meta text-ink-muted">
              {r.role}
              <br />
              <code dir="ltr">{r.cls}</code>
            </td>
            <td className={`py-4 text-ink ${r.cls}`}>{r.sample}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
}

/** Raw size / line-height tokens from index.css. */
export const Tokens: StoryObj = {
  render: () => (
    <ul className="flex flex-col gap-2 text-body" dir="ltr">
      {byPrefix("text-").map((t) => (
        <li className="flex gap-4" key={t.name}>
          <code className="w-80 text-ink">--{t.name}</code>
          <span className="text-ink-muted">{t.value}</span>
        </li>
      ))}
    </ul>
  ),
}

export const Weights: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-2 text-title text-ink">
      <p className="font-normal">400 · גוף טקסט</p>
      <p className="font-medium">500 · צ׳יפים, ניווט</p>
      <p className="font-semibold">600 · כפתורים ותוויות</p>
      <p className="font-bold">700 · כותרות</p>
    </div>
  ),
}
