// E2E Tests: Landing Page
import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('should display landing page', async ({ page }) => {
    await page.goto('/');
    
    // Check hero section
    await expect(page.getByRole('heading', { name: /pingguard/i })).toBeVisible();
    
    // Check navigation
    await expect(page.getByRole('link', { name: /features/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /pricing/i })).toBeVisible();
    
    // Check CTA buttons
    await expect(page.getByRole('link', { name: /get started/i })).toBeVisible();
  });

  test('should navigate to login from landing page', async ({ page }) => {
    await page.goto('/');
    
    // Click login button
    await page.getByRole('link', { name: /login/i }).first().click();
    
    // Should navigate to login page
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('should navigate to register from landing page', async ({ page }) => {
    await page.goto('/');
    
    // Click get started button
    await page.getByRole('link', { name: /get started/i }).first().click();
    
    // Should navigate to register page
    await expect(page).toHaveURL(/\/auth\/register/);
  });

  test('should have working hero section', async ({ page }) => {
    await page.goto('/');
    
    // Check for hero content
    const hero = page.locator('section').first();
    await expect(hero).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Should still display correctly
    await expect(page.getByRole('heading', { name: /pingguard/i })).toBeVisible();
  });
});
