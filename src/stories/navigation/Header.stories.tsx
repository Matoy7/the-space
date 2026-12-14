import type { Meta, StoryObj } from "@storybook/react-vite"
import { useRef, useState } from "react"
import { expect, fn, userEvent, within } from "storybook/test"
import { AppHeader, DesktopHeader, type Page } from "../../SiteHeader"

/**
 * Site header (`src/SiteHeader.tsx`). `AppHeader` is the header of every page: the 96px desktop/tablet bar
 * (`DesktopHeader`: logo, nav, profile, bell) from 768px, and the 64px phone bar (menu, logo, bell) below.
 * Smart sticky: it slides away while scrolling down and returns on scroll up (`useSmartHeader`).
 * Nav: "עלינו" and "צרו קשר" are page links (underlined on their page); the four categories select a category on
 * the home page (underlined while selected). The 2px accent underline never moves the items.
 */
const meta = {
  title: "Navigation/Header",
  component: AppHeader,
  parameters: { layout: "fullscreen" },
  argTypes: {
    current: {
      control: "select",
      options: ["home", "about", "contact", "listing", "hosts", "host", "join"],
    },
  },
  args: {
    current: "home",
    menuOpen: false,
    onOpenMenu: fn(),
    menuButtonRef: { current: null },
  },
  render: function Render(args) {
    const ref = useRef<HTMLButtonElement>(null)
    return <AppHeader {...args} menuButtonRef={ref} />
  },
} satisfies Meta<typeof AppHeader>
export default meta
type Story = StoryObj<typeof meta>

/** Resize with the viewport toolbar: phone bar below 768px, desktop bar above. */
export const Responsive: Story = {}
export const Desktop: Story = { globals: { viewport: { value: "desktop" } } }
export const Tablet: Story = { globals: { viewport: { value: "tablet" } } }
export const Phone: Story = {
  globals: { viewport: { value: "phone" } },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "פתח תפריט" }),
    )
    await expect(args.onOpenMenu).toHaveBeenCalled()
  },
}
/** On the About page "עלינו" carries the underline and no category is marked. */
export const OnAboutPage: Story = {
  args: { current: "about" },
  globals: { viewport: { value: "desktop" } },
}

/** `DesktopHeader` alone: click a category to move the underline (state shared through CategoryContext). */
export const DesktopNavigation: StoryObj = {
  globals: { viewport: { value: "desktop" } },
  render: function Render() {
    const [page] = useState<Page>("home")
    return <DesktopHeader current={page} />
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    const item = c.getByRole("button", { name: "סדנאות" })
    await userEvent.click(item)
    await expect(item).toHaveAttribute("aria-pressed", "true")
  },
}
/** Hover and keyboard focus on the nav items and icons. */
export const NavStates: StoryObj = {
  globals: { viewport: { value: "desktop" } },
  parameters: {
    pseudo: {
      hover: ["nav li:nth-child(3) button"],
      focusVisible: ["nav li:nth-child(5) button"],
    },
  },
  render: () => <DesktopHeader current="home" />,
}
