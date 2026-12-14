import type { Meta, StoryObj } from "@storybook/react-vite"
import App from "../../App"

/**
 * Whole pages, rendered by the real app (`src/App.tsx`) at their route — header, page and footer exactly as on the
 * site. Use the viewport toolbar for phone / tablet / desktop.
 */
const meta = {
  title: "Pages/Site",
  component: App,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof App>
export default meta
type Story = StoryObj<typeof meta>

const at = (hash: string): Story => ({
  loaders: [
    async () => {
      window.location.hash = hash
      return {}
    },
  ],
})

export const Home = at("")
export const AllEvents = at("#/events")
export const Retreats = at("#/retreats")
export const Region = at("#/region/north")
export const Event = at("#/event/galilee-yoga-retreat")
export const Instructors = at("#/hosts")
export const Instructor = at("#/host/noa-levi")
export const InstructorEvents = at("#/host/noa-levi/events")
export const Join = at("#/join")
export const About = at("#/about")
export const Contact = at("#/contact")
