import type { Meta, StoryObj } from "@storybook/react-vite"
import { ContactCta } from "../../ContactPage"

/** Promotional block (`ContactCta`, `src/ContactPage.tsx`) closing the About page: a short invitation and a primary
 * "יצירת קשר" link. */
const meta = {
  title: "Cards/Contact invitation",
  component: ContactCta,
} satisfies Meta<typeof ContactCta>
export default meta
export const Default: StoryObj<typeof meta> = {}
