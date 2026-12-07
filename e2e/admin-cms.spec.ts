import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "nicholas@example.com";
const ADMIN_PASSWORD =
  process.env.ADMIN_INITIAL_PASSWORD ?? "ChangeMeStrongPassword123!";

test.describe("Admin CMS Authentication & End-to-End CRUD Propagation", () => {
  test.describe.configure({ mode: "serial" });

  test("blocks unauthenticated /admin access and redirects to /login", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole("button", { name: /sign in to dashboard/i }),
    ).toBeVisible();
  });

  test("signs in as admin, verifies Analytics Dashboard & native scroll, and runs full Project CRUD propagation", async ({
    page,
  }) => {
    const testSlug = `e2e-verify-${Date.now()}`;
    const testTitle = `E2E Case Study ${Date.now()}`;

    await page.goto("/login");
    await page.getByLabel(/email address/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /sign in to dashboard/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: /portfolio analytics/i }),
    ).toBeVisible();

    // Verify Locomotive Scroll is NEVER mounted inside /admin
    const hasLenisClass = await page.evaluate(() =>
      document.documentElement.classList.contains("lenis"),
    );
    expect(hasLenisClass).toBe(false);

    // Navigate to New Project and publish a test case study
    await page.goto("/admin/projects/new");
    await page.getByLabel(/project title/i).fill(testTitle);
    await page.getByLabel(/url slug/i).fill(testSlug);
    await page
      .getByLabel(/short editorial summary/i)
      .fill("Automated Playwright E2E verification project summary.");
    await page.getByRole("button", { name: /publish project/i }).click();

    await expect(page).toHaveURL(/\/admin\/projects$/);
    await expect(page.getByText(testTitle)).toBeVisible();

    // Verify immediate public propagation via revalidateTag
    await page.goto(`/projects/${testSlug}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(testTitle);

    // Clean up test project from Admin CMS
    await page.goto("/admin/projects");
    const row = page
      .locator(".rounded-lg", { hasText: testTitle })
      .filter({ has: page.locator('button[title="Delete project"]') });
    await row.first().locator('button[title="Delete project"]').click();
    await page.getByRole("button", { name: /delete permanently/i }).click();
    await expect(page.getByText(testTitle, { exact: true })).toHaveCount(0);

    // Verify deleted project returns 404 publicly
    const afterDelete = await page.goto(`/projects/${testSlug}`);
    expect(afterDelete?.status()).toBe(404);
  });

  test("submits Contact Form publicly, verifies arrival in Admin Inbox, and cleans up", async ({
    page,
  }) => {
    const uniqueSubject = `E2E Inquiry ${Date.now()}`;

    // Submit public contact form
    await page.addInitScript(() => {
      window.sessionStorage.setItem("nicholas_obsidian_curtain_seen", "1");
    });
    await page.goto("/#contact", { waitUntil: "domcontentloaded" });
    await page.locator("#contact-name").fill("Playwright Recruiter");
    await page.locator("#contact-email").fill("recruiter@example.com");
    await page.locator("#contact-subject").fill(uniqueSubject);
    await page
      .locator("#contact-message")
      .fill("Testing end-to-end contact form submission into the CMS inbox.");
    await page.getByRole("button", { name: /send inquiry/i }).click();
    await expect(page.getByText(/inquiry received/i)).toBeVisible({ timeout: 15000 });

    // Sign into Admin Inbox and verify message arrived
    await page.goto("/login");
    await page.getByLabel(/email address/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /sign in to dashboard/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await page.goto("/admin/messages");
    await expect(page.getByText(uniqueSubject)).toBeVisible();

    // Delete the E2E test message so inbox stays clean
    const msgRow = page.locator("tr", { hasText: uniqueSubject });
    await msgRow.locator('button[title="Delete message"]').click();
    await page.getByRole("button", { name: /delete permanently/i }).click();
    await expect(page.getByText(uniqueSubject, { exact: true })).toHaveCount(0);
  });
});

