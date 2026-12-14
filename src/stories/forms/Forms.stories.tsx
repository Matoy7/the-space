import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import ContactPage from "../../ContactPage"
import JoinPage from "../../JoinPage"

/** The site's two real forms, with their validation. Submitting opens the visitor's mail app (mailto). */
const meta = {
  title: "Forms & Inputs/Forms",
  parameters: { layout: "fullscreen" },
} satisfies Meta
export default meta
type Story = StoryObj

export const Contact: Story = { render: () => <ContactPage /> }
/** Submitting empty shows an error on each required field. */
export const ContactValidation: Story = {
  render: () => <ContactPage />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    await userEvent.click(c.getByRole("button", { name: "שליחת הודעה" }))
    await expect(c.getByLabelText("שם מלא")).toHaveAttribute(
      "aria-invalid",
      "true",
    )
  },
}
export const Join: Story = { render: () => <JoinPage /> }
export const JoinValidation: Story = {
  render: () => <JoinPage />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    await userEvent.click(c.getByRole("button", { name: /שליחת/ }))
    await expect(
      canvasElement.querySelectorAll('[aria-invalid="true"]').length,
    ).toBeGreaterThan(0)
  },
}
