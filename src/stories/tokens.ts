/**
 * Reads the design tokens straight from src/index.css (the @theme block), so the Foundations pages always show
 * the real tokens — nothing is copied into Storybook.
 */
import css from "../index.css?raw"

export type Token = { name: string; value: string; note: string; group: string }

const themeBlock = css.slice(
  css.indexOf("@theme {"),
  css.indexOf("}", css.indexOf("@theme {")),
)

export const tokens: Token[] = (() => {
  const out: Token[] = []
  let group = ""
  for (const raw of themeBlock.split("\n")) {
    const line = raw.trim()
    const heading = line.match(/^\/\*\s*(?:-+\s*)?([^*]+?)\s*(?:-+\s*)?\*\/$/)
    if (heading) {
      group = heading[1]
      continue
    }
    const m = line.match(/^--([\w-]+):\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?/)
    if (m) out.push({ name: m[1], value: m[2].trim(), note: m[3] ?? "", group })
  }
  return out
})()

export const byPrefix = (prefix: string) =>
  tokens.filter((t) => t.name.startsWith(prefix))
