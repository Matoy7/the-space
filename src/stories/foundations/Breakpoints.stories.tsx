import type { Meta, StoryObj } from "@storybook/react-vite"

/** Two breakpoints. Use the toolbar's viewport menu to preview at Phone 390, Tablet 768, Laptop 1024, Desktop 1440. */
const meta = { title: "Foundations/Breakpoints" } satisfies Meta
export default meta

export const Live: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-4">
      <p className="rounded-card bg-control p-4 text-body text-ink">
        <span className="font-bold md:hidden">Phone (&lt;768): </span>
        <span className="hidden font-bold md:inline lg:hidden">
          md · 768–1023:{" "}
        </span>
        <span className="hidden font-bold lg:inline">lg · ≥1024: </span>
        <span className="md:hidden">
          phone bar, drawer, category circles, one-column lists, carousels with
          a peek.
        </span>
        <span className="hidden md:inline lg:hidden">
          desktop header and footer columns, two cards per carousel view.
        </span>
        <span className="hidden lg:inline">
          desktop layouts: 992px page column, three cards per view, grids of
          three.
        </span>
      </p>
      <table className="text-body">
        <tbody>
          <tr className="border-b border-line">
            <td className="py-2 pe-8 font-semibold">md · 768px</td>
            <td>Desktop header (96px), footer columns, two-up grids</td>
          </tr>
          <tr className="border-b border-line">
            <td className="py-2 pe-8 font-semibold">lg · 1024px</td>
            <td>Desktop layouts, 992px column (`max-w-page`), large photos</td>
          </tr>
        </tbody>
      </table>
    </div>
  ),
}
