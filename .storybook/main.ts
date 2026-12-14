import type { StorybookConfig } from "@storybook/react-vite"
import type { PluginOption } from "vite"

/**
 * Storybook — the component catalogue of המרחב.
 * Uses the app's own vite.config.ts (React, Tailwind v4, the "@" alias) so components render exactly as in
 * production; only the site-publishing plugins (Figma Make hosting, share pages) are left out.
 */
const SITE_ONLY_PLUGINS = /^(figma-|social-previews)/

const flatten = (plugins: PluginOption[]): PluginOption[] =>
  plugins.flatMap((p) => (Array.isArray(p) ? flatten(p) : [p]))

const config: StorybookConfig = {
  framework: { name: "@storybook/react-vite", options: {} },
  stories: ["../src/stories/**/*.mdx", "../src/stories/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "storybook-addon-pseudo-states",
  ],
  // The site's photos, logo and fonts, served from the same paths as on the site.
  staticDirs: ["../public"],
  core: { disableTelemetry: true },
  typescript: { reactDocgen: "react-docgen-typescript" },
  async viteFinal(viteConfig) {
    viteConfig.plugins = flatten(viteConfig.plugins ?? []).filter(
      (p) =>
        !(
          p &&
          typeof p === "object" &&
          "name" in p &&
          SITE_ONLY_PLUGINS.test(String(p.name))
        ),
    )
    return viteConfig
  },
}

export default config
