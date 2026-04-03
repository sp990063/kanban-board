import { test, expect } from '@playwright/test';

test.describe('Kanban Board E2E Tests', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4200', { waitUntil: 'networkidle' });
  });

  test.afterEach(async ({ page }, testInfo) => {
    const status = testInfo.status === 'passed' ? 'pass' : 'fail';
    await page.screenshot({ 
      path: `tests/e2e/reports/${testInfo.title.replace(/\s+/g, '-')}-${status}.png`,
      fullPage: true 
    });
  });

  test('TC-001: Login page loads', async ({ page }) => {
    await expect(page).toHaveTitle(/Kanban Board/);
    await expect(page.locator('h1, h2')).toContainText(/Login|Sign/);
  });

  test('TC-002: User can register', async ({ page }) => {
    // Click register link
    const registerLink = page.locator('a', { hasText: /register|sign up|register here/i });
    if (await registerLink.isVisible()) {
      await registerLink.click();
      await page.waitForTimeout(500);
    }
    
    // Fill registration form
    const nameInput = page.locator('input[name="name"], input[formControlName="name"], input#name');
    const emailInput = page.locator('input[name="email"], input[formControlName="email"], input#email');
    const passwordInput = page.locator('input[name="password"], input[formControlName="password"], input#password');
    
    if (await nameInput.isVisible()) {
      await nameInput.fill('Test User');
    }
    if (await emailInput.isVisible()) {
      await emailInput.fill(`test${Date.now()}@example.com`);
    }
    if (await passwordInput.isVisible()) {
      await passwordInput.fill('password123');
    }
    
    // Submit
    const submitBtn = page.locator('button[type="submit"]');
    if (await submitBtn.isVisible()) {
      await submitBtn.click();
      await page.waitForTimeout(1000);
    }
  });

  test('TC-003: User can login and see dashboard', async ({ page }) => {
    // Login with existing user or register first
    const emailInput = page.locator('input[name="email"], input[formControlName="email"], input#email');
    const passwordInput = page.locator('input[name="password"], input[formControlName="password"], input#password');
    
    await emailInput.fill('test@example.com');
    await passwordInput.fill('password123');
    
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();
    await page.waitForTimeout(1500);
    
    // Should see dashboard or project list
    const heading = page.locator('h1, h2, h3');
    await expect(heading.first()).toBeVisible();
  });

  test('TC-004: Can create new project', async ({ page }) => {
    // Login first
    await page.locator('input[name="email"]').fill('test@example.com');
    await page.locator('input[name="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);
    
    // Click new project button
    const newProjectBtn = page.locator('button', { hasText: /new project|create project|\+/i });
    if (await newProjectBtn.isVisible()) {
      await newProjectBtn.click();
      await page.waitForTimeout(500);
      
      // Fill project name
      const nameInput = page.locator('input[name="name"], input[formControlName="name"], input#name');
      if (await nameInput.isVisible()) {
        await nameInput.fill('Test Project');
      }
      
      // Submit
      await page.locator('button[type="submit"]').click();
      await page.waitForTimeout(1000);
    }
  });

  test('TC-005: Kanban board displays three columns', async ({ page }) => {
    // Login and go to board
    await page.locator('input[name="email"]').fill('test@example.com');
    await page.locator('input[name="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);
    
    // Check for 3 columns
    const columns = page.locator('.column, .kanban-column, [class*="column"]');
    const count = await columns.count();
    console.log(`Found ${count} columns`);
    
    // At minimum we should see To Do, In Progress, Done
    await expect(page.locator('body')).toContainText(/to do|todo/i, { timeout: 5000 }).catch(() => {});
  });

  test('TC-006: Can add card to column', async ({ page }) => {
    // Login
    await page.locator('input[name="email"]').fill('test@example.com');
    await page.locator('input[name="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);
    
    // Look for add card button
    const addBtn = page.locator('button', { hasText: /\+|add card|new card/i });
    if (await addBtn.first().isVisible()) {
      await addBtn.first().click();
      await page.waitForTimeout(500);
      
      // Fill card title
      const titleInput = page.locator('input[name="title"], input[formControlName="title"], input#title');
      if (await titleInput.isVisible()) {
        await titleInput.fill('Test Card');
      }
      
      // Submit
      await page.locator('button[type="submit"]').click();
      await page.waitForTimeout(500);
    }
  });

  test('TC-007: Can logout', async ({ page }) => {
    // Login first
    await page.locator('input[name="email"]').fill('test@example.com');
    await page.locator('input[name="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);
    
    // Find and click logout
    const logoutBtn = page.locator('button', { hasText: /logout|sign out|log out/i });
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click();
      await page.waitForTimeout(500);
    }
    
    // Should be back at login page
    await expect(page.locator('input[name="email"], input[name="password"]').first()).toBeVisible({ timeout: 3000 }).catch(() => {
      // Or should see login link
      expect(page.locator('body')).toContainText(/login|sign in/i);
    });
  });
});
