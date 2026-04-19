import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ConversionResult from './ConversionResult';

// Since ConversionResult is a server component (async), 
// we provide a wrapper that helps Storybook handle it if possible, 
// or simply document its expected visual output.
const meta: Meta<typeof ConversionResult> = {
  title: 'Components/ConversionResult',
  component: ConversionResult,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-4xl mx-auto p-12 bg-white">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ConversionResult>;

export const Loading: Story = {
  args: {
    amount: 100,
    from: 'USD',
    to: 'EUR',
  },
};
