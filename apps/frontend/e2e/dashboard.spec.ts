// E2E Tests: Dashboard
import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test('should display dashboard when authenticated', async ({ page }) => {
    // Login first (requires backend)
    await page.goto('/auth/login');
    
    // Fill in login form
    await page.getByPlaceholder(/email/i).fill('test@example.com');
    await page.getByPlaceholder(/password/i).fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    
    // Dashboard should have stats cards
    await expect(page.locator('.card, [class*="card"]').first()).toBeVisible();
  });

  test('should display navigation links', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check navigation elements
    await expect(page.getByRole('link', { name: /dashboard/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /targets/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /alerts/i })).toBeVisible();
  });

  test('should navigate to targets page', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Click targets link
    await page.getByRole('link', { name: /targets/i }).click();
    
    // Should navigate to targets
    await expect(page).toHaveURL(/\/dashboard\/targets/);
  });

  test('should navigate to alerts page', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Click alerts link
    await page.getByRole('link', { name: /alerts/i }).click();
    
    // Should navigate to alerts
    await expect(page).toHaveURL(/\/dashboard\/alerts/);
  });
});
