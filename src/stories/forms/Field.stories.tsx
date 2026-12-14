import type { Meta, StoryObj } from "@storybook/react-vite"
import { useId, useState } from "react"
import { expect, userEvent, within } from "storybook/test"
import { fieldClass, fieldErrorClass, fieldLabelClass } from "../../ui"

type Args = {
  label: string
  placeholder: string
  error: string
  disabled: boolean
  multiline: boolean
  type: string
}

/**
 * Text field — `fieldClass(invalid)` + `fieldLabelClass` + `fieldErrorClass` from `src/ui.tsx`, the one form pattern
 * of the site (contact, join, filter dates). 48px, surface fill, 1px line border; hover darkens the border, focus
 * shows the accent ring, an error turns the border `danger` and adds a message linked with `aria-describedby`.
 * Labels are always visible.
 */
const meta = {
  title: "Forms & Inputs/Text field",
  argTypes: {
    type: { control: "select", options: ["text", "tel", "email", "date"] },
  },
  args: {
    label: "שם מלא",
    placeholder: "איך קוראים לך?",
    error: "",
    disabled: false,
    multiline: false,
    type: "text",
  },
  render: function Render({
    label,
    placeholder,
    error,
    disabled,
    multiline,
    type,
  }) {
    const id = useId()
    return (
      <div className="max-w-reading">
        <label className={fieldLabelClass} htmlFor={id}>
          {label}
        </label>
        {multiline ? (
          <textarea
            aria-describedby={error ? `${id}-e` : undefined}
            aria-invalid={Boolean(error)}
            className={fieldClass(Boolean(error), "h-24 resize-y py-3")}
            disabled={disabled}
            id={id}
            placeholder={placeholder}
          />
        ) : (
          <input
            aria-describedby={error ? `${id}-e` : undefined}
            aria-invalid={Boolean(error)}
            className={fieldClass(Boolean(error), "h-12")}
            disabled={disabled}
            id={id}
            placeholder={placeholder}
            type={type}
          />
        )}
        {error && (
          <p className={fieldErrorClass} id={`${id}-e`}>
            {error}
          </p>
        )}
      </div>
    )
  },
} satisfies Meta<Args>
export default meta
type Story = StoryObj<Args>

export const Default: Story = {}
export const Filled: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText("שם מלא")
    await userEvent.type(input, "נועה לוי")
    await expect(input).toHaveValue("נועה לוי")
  },
}
export const Hover: Story = { parameters: { pseudo: { hover: true } } }
export const Focus: Story = { parameters: { pseudo: { focusVisible: true } } }
export const Invalid: Story = {
  args: {
    label: "טלפון נייד",
    placeholder: "050-0000000",
    type: "tel",
    error: "נא להזין מספר נייד ישראלי תקין",
  },
}
export const Disabled: Story = { args: { disabled: true } }
export const Multiline: Story = {
  args: { label: "הודעה", placeholder: "במה נוכל לעזור?", multiline: true },
}
/** Date picker: the native date input in the field style (filter sheet "מתאריך" / "עד תאריך"). */
export const Date: Story = {
  args: { label: "מתאריך", type: "date", placeholder: "" },
}

/** Phone and email stay left-to-right inside the RTL form. */
export const PhoneNumber: Story = {
  render: function Render() {
    const id = useId()
    const [v, setV] = useState("")
    return (
      <div className="max-w-reading">
        <label className={fieldLabelClass} htmlFor={id}>
          טלפון נייד
        </label>
        <input
          className={fieldClass(false, "h-12 text-right")}
          dir="ltr"
          id={id}
          inputMode="tel"
          onChange={(e) => setV(e.target.value)}
          placeholder="050-0000000"
          type="tel"
          value={v}
        />
      </div>
    )
  },
}
