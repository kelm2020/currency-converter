import { render, screen } from '@testing-library/react';
import Page from './page';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';

// Mock the main app component to isolate the page smoke test
vi.mock('@/components/CurrencyConverterApp', () => ({
  default: () => <div data-testid="main-app">Main App</div>
}));

describe('Root Page', () => {
  it('renders the CurrencyConverterApp', () => {
    render(<Page />);
    expect(screen.getByTestId('main-app')).toBeInTheDocument();
  });
});
