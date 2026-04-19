import type { Meta, StoryObj } from '@storybook/react';
import CurrencyConverterApp from './CurrencyConverterApp';
import Providers from '@/app/providers';

const meta: Meta<typeof CurrencyConverterApp> = {
  title: 'Applications/CurrencyConverter',
  component: CurrencyConverterApp,
  decorators: [
    (Story) => (
      <Providers>
        <div className="bg-gray-100 min-h-[600px]">
          <Story />
        </div>
      </Providers>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof CurrencyConverterApp>;

export const Default: Story = {};

export const Mobile: Story = {
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
  },
};
