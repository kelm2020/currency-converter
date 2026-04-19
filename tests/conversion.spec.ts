import { test, expect } from '@playwright/test';

/**
 * E2E test for the core currency conversion flow
 */
test.describe('Currency Conversion Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the local dev server
    await page.goto('http://localhost:3000');
  });

  test('should convert 100 USD to EUR correctly', async ({ page }) => {
    // 1. Locate and fill the amount input
    const amountInput = page.locator('input[type="number"]');
    await amountInput.fill('100');

    // 2. Select target currency (assuming CZK or EUR as destinations)
    const selects = page.locator('select');
    await selects.nth(1).selectOption('EUR');

    // 3. Verify the result exists and contains expected value
    // The component uses Intl.NumberFormat and large headings for the result
    const resultHeading = page.locator('h2').last();
    
    // Wait for the specific result to appear (allowing for API delay)
    await expect(resultHeading).toContainText('EUR', { timeout: 10000 });
    
    // Check that it's a non-zero number
    const resultText = await resultHeading.innerText();
    expect(parseFloat(resultText.replace(/[^0-9.]/g, ''))).toBeGreaterThan(0);
  });

  test('should swap currencies', async ({ page }) => {
    const fromSelect = page.locator('select').first();
    const initialFromValue = await fromSelect.inputValue();
    
    const swapButton = page.locator('button[aria-label="Swap currencies"]');
    await swapButton.click();
    
    const newFromValue = await fromSelect.inputValue();
    expect(newFromValue).not.toBe(initialFromValue);
  });
});
