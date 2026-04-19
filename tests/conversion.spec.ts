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

    // 2. Select EUR as destination (using the visible name 'Euro')
    const selects = page.locator('select');
    await selects.nth(1).selectOption({ label: 'Euro' });

    // 3. Verify the result exists and contains expected value
    // The component uses full names like "Euro" in the result heading
    const resultHeading = page.locator('h2').last();
    
    // Wait for the specific result to appear (allowing for API delay)
    // The UI renders "X.XXXX Euro"
    await expect(resultHeading).toContainText('Euro', { timeout: 15000 });
    
    // Check that it's a non-zero number
    const resultText = await resultHeading.innerText();
    expect(parseFloat(resultText.replace(/[^0-9.]/g, ''))).toBeGreaterThan(0);
  });

  test('should swap currencies', async ({ page }) => {
    const fromSelect = page.locator('select').first();
    
    // Wait for initial value to be populated
    await expect(fromSelect).not.toHaveValue('', { timeout: 10000 });
    const initialFromValue = await fromSelect.inputValue();
    
    const swapButton = page.locator('button[aria-label="Swap currencies"]');
    await swapButton.click();
    
    // Verify it swapped (the value should change)
    await expect(fromSelect).not.toHaveValue(initialFromValue, { timeout: 5000 });
    const newFromValue = await fromSelect.inputValue();
    expect(newFromValue).not.toBe(initialFromValue);
    expect(newFromValue).not.toBe('');
  });
});
