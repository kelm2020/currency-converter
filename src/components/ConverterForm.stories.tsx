import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ConverterForm from './ConverterForm';

// Mocking Next.js navigation hooks
// Note: In a real project with @storybook/nextjs this is handled automatically.
// Since we are using Vite builder, we mock them at the component level or via decorators.
const meta: Meta<typeof ConverterForm> = {
  title: 'Components/ConverterForm',
  component: ConverterForm,
  tags: ['autodocs'],
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  decorators: [
    (Story) => (
      <div className="max-w-4xl mx-auto p-12 bg-white shadow-sm rounded-lg mt-8">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ConverterForm>;

const mockCurrencies = {
  USD: { name: 'United States Dollar', symbol: '$' },
  EUR: { name: 'Euro', symbol: '€' },
  GBP: { name: 'British Pound', symbol: '£' },
  JPY: { name: 'Japanese Yen', symbol: '¥' },
};

export const Default: Story = {
  args: {
    currencies: mockCurrencies,
    initialValues: {
      amount: 100,
      from: 'USD',
      to: 'EUR',
    },
  },
};

export const LargeAmount: Story = {
  args: {
    currencies: mockCurrencies,
    initialValues: {
      amount: 1500000.50,
      from: 'GBP',
      to: 'JPY',
    },
  },
};
