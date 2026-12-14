import type { Decorator, Preview } from "@storybook/react-vite"
import { useEffect, useMemo, useState } from "react"
import "../src/index.css"
import { FilterProvider } from "../src/filters"
import { CategoryContext, categories } from "../src/SiteHeader"

/**
 * Every story renders inside the app's real global styles (tokens, Assistant font, focus ring) and the same
 * providers the app uses, in Hebrew RTL by default. The toolbar switches direction for LTR checks.
 */
const withAppEnvironment: Decorator = (Story, context) => {
  const dir = context.globals.direction === "ltr" ? "ltr" : "rtl"
  useEffect(() => {
    document.documentElement.dir = dir
    document.documentElement.lang = dir === "rtl" ? "he" : "en"
  }, [dir])
  const [category, setCategory] = useState(categories[0].name)
  const categoryValue = useMemo(() => ({ category, setCategory }), [category])
  return (
    <CategoryContext.Provider value={categoryValue}>
      <FilterProvider>
        <div dir={dir}>
          <Story />
        </div>
      </FilterProvider>
    </CategoryContext.Provider>
  )
}

const preview: Preview = {
  tags: ["autodocs"],
  decorators: [withAppEnvironment],
  globalTypes: {
    direction: {
      description:
        "Text direction (Hebrew RTL is the site's primary direction)",
      toolbar: {
        title: "Direction",
        icon: "transfer",
        items: [
          { value: "rtl", title: "RTL — עברית" },
          { value: "ltr", title: "LTR" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    direction: "rtl",
    backgrounds: { value: "page" },
  },
  parameters: {
    layout: "padded",
    controls: { expanded: true, matchers: { color: /(background|color)$/i } },
    backgrounds: {
      options: {
        page: { name: "Page (ivory)", value: "#fdf7f3" },
        surface: { name: "Surface", value: "#fbf9f6" },
        control: { name: "Header bar", value: "#f0e7de" },
        footer: { name: "Footer brown", value: "#49382e" },
        photo: { name: "Dark photo", value: "#292524" },
      },
    },
    viewport: {
      options: {
        phoneSmall: {
          name: "Phone S · 320",
          styles: { width: "320px", height: "640px" },
          type: "mobile",
        },
        phone: {
          name: "Phone · 390",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
        tablet: {
          name: "Tablet · 768",
          styles: { width: "768px", height: "1024px" },
          type: "tablet",
        },
        laptop: {
          name: "Laptop · 1024",
          styles: { width: "1024px", height: "768px" },
          type: "desktop",
        },
        desktop: {
          name: "Desktop · 1440",
          styles: { width: "1440px", height: "900px" },
          type: "desktop",
        },
      },
    },
    a11y: { test: "todo" },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Foundations",
          "Layout",
          "Navigation",
          "Buttons & Actions",
          "Cards",
          "Forms & Inputs",
          "Feedback & Overlays",
          "Specialized",
          "Pages",
        ],
      },
    },
  },
}

export default preview
