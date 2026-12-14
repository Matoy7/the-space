import type { Meta, StoryObj } from "@storybook/react-vite"
import { RegionCard, regionCards } from "../../RegionCarousel"
import { railItem } from "../../Rail"

/** Region card (`RegionCard`, `src/RegionCarousel.tsx`): the same frame as the rail event card — photo from one of
 * the region's own activities, real activity count, link to the region's listing. */
const meta = {
  title: "Cards/Region card",
  component: RegionCard,
  args: regionCards[0],
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RegionCard>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const SingleActivity: Story = { args: { ...regionCards[0], count: 1 } }
export const Hover: Story = { parameters: { pseudo: { hover: true } } }
export const AllRegions: Story = {
  decorators: [],
  render: () => (
    <ul className="flex flex-wrap gap-4">
      {regionCards.map((r) => (
        <li className={railItem} key={r.id}>
          <RegionCard {...r} />
        </li>
      ))}
    </ul>
  ),
}
