import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import CurrencyConverterApp from './CurrencyConverterApp';
import Providers from '@/app/providers';

const meta: Meta<typeof CurrencyConverterApp> = {
  title: 'Applications/CurrencyConverter',
  component: CurrencyConverterApp,
  decorators: [
    (Story) => (
      <Providers>
        <div className="bg-gray-100 min-h-[600px] p-4">
          <Story />
        </div>
      </Providers>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    a11y: {
      element: '#storybook-root',
    },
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
  
  export const ErrorState: Story = {
    parameters: {
      msw: {
        handlers: [
          // Mocking a failure if needed
        ],
      },
    },
    // We can't easily force error state in the app without mocking useCurrencyConverter 
    // but we can provide meta-data for the story.
  };
