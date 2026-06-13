import { test, expect } from '@playwright/test';

test.describe('Materials Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', 'admin@qms.com');
    await page.fill('input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should display materials list', async ({ page }) => {
    await page.goto('/materials');
    await expect(page.locator('h1')).toContainText('\u7269\u6599\u7ba1\u7406');
  });

  test('should navigate to create material page', async ({ page }) => {
    await page.goto('/materials');
    await page.click('a[href="/materials/new"]');
    await expect(page.locator('h1')).toContainText('\u65b0\u5efa\u7269\u6599');
  });
});
