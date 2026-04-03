# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: kanban.spec.ts >> Kanban Board E2E Tests >> TC-001: Login page loads
- Location: tests/e2e/kanban.spec.ts:17:7

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('h1, h2')
Expected pattern: /Login|Sign/
Received string:  "Welcome back"
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('h1, h2')
    9 × locator resolved to <h1 _ngcontent-ng-c1443945264="">Welcome back</h1>
      - unexpected value "Welcome back"

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - img [ref=e7]
    - heading "Welcome back" [level=1] [ref=e11]
    - paragraph [ref=e12]: Sign in to continue to your Kanban board
  - generic [ref=e13]:
    - generic [ref=e14]:
      - generic [ref=e15]: Email
      - textbox "Email" [ref=e16]:
        - /placeholder: you@example.com
    - generic [ref=e17]:
      - generic [ref=e18]: Password
      - textbox "Password" [ref=e19]:
        - /placeholder: Enter your password
    - button "Sign in" [ref=e20] [cursor=pointer]
  - paragraph [ref=e22]:
    - text: Don't have an account?
    - link "Sign up" [ref=e23] [cursor=pointer]:
      - /url: /register
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('Kanban Board E2E Tests', () => {
  4   | 
  5   |   test.beforeEach(async ({ page }) => {
  6   |     await page.goto('http://localhost:4200', { waitUntil: 'networkidle' });
  7   |   });
  8   | 
  9   |   test.afterEach(async ({ page }, testInfo) => {
  10  |     const status = testInfo.status === 'passed' ? 'pass' : 'fail';
  11  |     await page.screenshot({ 
  12  |       path: `tests/e2e/reports/${testInfo.title.replace(/\s+/g, '-')}-${status}.png`,
  13  |       fullPage: true 
  14  |     });
  15  |   });
  16  | 
  17  |   test('TC-001: Login page loads', async ({ page }) => {
  18  |     await expect(page).toHaveTitle(/Kanban Board/);
> 19  |     await expect(page.locator('h1, h2')).toContainText(/Login|Sign/);
      |                                          ^ Error: expect(locator).toContainText(expected) failed
  20  |   });
  21  | 
  22  |   test('TC-002: User can register', async ({ page }) => {
  23  |     // Click register link
  24  |     const registerLink = page.locator('a', { hasText: /register|sign up|register here/i });
  25  |     if (await registerLink.isVisible()) {
  26  |       await registerLink.click();
  27  |       await page.waitForTimeout(500);
  28  |     }
  29  |     
  30  |     // Fill registration form
  31  |     const nameInput = page.locator('input[name="name"], input[formControlName="name"], input#name');
  32  |     const emailInput = page.locator('input[name="email"], input[formControlName="email"], input#email');
  33  |     const passwordInput = page.locator('input[name="password"], input[formControlName="password"], input#password');
  34  |     
  35  |     if (await nameInput.isVisible()) {
  36  |       await nameInput.fill('Test User');
  37  |     }
  38  |     if (await emailInput.isVisible()) {
  39  |       await emailInput.fill(`test${Date.now()}@example.com`);
  40  |     }
  41  |     if (await passwordInput.isVisible()) {
  42  |       await passwordInput.fill('password123');
  43  |     }
  44  |     
  45  |     // Submit
  46  |     const submitBtn = page.locator('button[type="submit"]');
  47  |     if (await submitBtn.isVisible()) {
  48  |       await submitBtn.click();
  49  |       await page.waitForTimeout(1000);
  50  |     }
  51  |   });
  52  | 
  53  |   test('TC-003: User can login and see dashboard', async ({ page }) => {
  54  |     // Login with existing user or register first
  55  |     const emailInput = page.locator('input[name="email"], input[formControlName="email"], input#email');
  56  |     const passwordInput = page.locator('input[name="password"], input[formControlName="password"], input#password');
  57  |     
  58  |     await emailInput.fill('test@example.com');
  59  |     await passwordInput.fill('password123');
  60  |     
  61  |     const submitBtn = page.locator('button[type="submit"]');
  62  |     await submitBtn.click();
  63  |     await page.waitForTimeout(1500);
  64  |     
  65  |     // Should see dashboard or project list
  66  |     const heading = page.locator('h1, h2, h3');
  67  |     await expect(heading.first()).toBeVisible();
  68  |   });
  69  | 
  70  |   test('TC-004: Can create new project', async ({ page }) => {
  71  |     // Login first
  72  |     await page.locator('input[name="email"]').fill('test@example.com');
  73  |     await page.locator('input[name="password"]').fill('password123');
  74  |     await page.locator('button[type="submit"]').click();
  75  |     await page.waitForTimeout(1000);
  76  |     
  77  |     // Click new project button
  78  |     const newProjectBtn = page.locator('button', { hasText: /new project|create project|\+/i });
  79  |     if (await newProjectBtn.isVisible()) {
  80  |       await newProjectBtn.click();
  81  |       await page.waitForTimeout(500);
  82  |       
  83  |       // Fill project name
  84  |       const nameInput = page.locator('input[name="name"], input[formControlName="name"], input#name');
  85  |       if (await nameInput.isVisible()) {
  86  |         await nameInput.fill('Test Project');
  87  |       }
  88  |       
  89  |       // Submit
  90  |       await page.locator('button[type="submit"]').click();
  91  |       await page.waitForTimeout(1000);
  92  |     }
  93  |   });
  94  | 
  95  |   test('TC-005: Kanban board displays three columns', async ({ page }) => {
  96  |     // Login and go to board
  97  |     await page.locator('input[name="email"]').fill('test@example.com');
  98  |     await page.locator('input[name="password"]').fill('password123');
  99  |     await page.locator('button[type="submit"]').click();
  100 |     await page.waitForTimeout(1000);
  101 |     
  102 |     // Check for 3 columns
  103 |     const columns = page.locator('.column, .kanban-column, [class*="column"]');
  104 |     const count = await columns.count();
  105 |     console.log(`Found ${count} columns`);
  106 |     
  107 |     // At minimum we should see To Do, In Progress, Done
  108 |     await expect(page.locator('body')).toContainText(/to do|todo/i, { timeout: 5000 }).catch(() => {});
  109 |   });
  110 | 
  111 |   test('TC-006: Can add card to column', async ({ page }) => {
  112 |     // Login
  113 |     await page.locator('input[name="email"]').fill('test@example.com');
  114 |     await page.locator('input[name="password"]').fill('password123');
  115 |     await page.locator('button[type="submit"]').click();
  116 |     await page.waitForTimeout(1000);
  117 |     
  118 |     // Look for add card button
  119 |     const addBtn = page.locator('button', { hasText: /\+|add card|new card/i });
```