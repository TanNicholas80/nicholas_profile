import { expect, test } from "@playwright/test";

test.describe("Public Portfolio Journeys", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("nicholas_obsidian_curtain_seen", "1");
    });
  });

  test("renders all 7 luxury portfolio sections cleanly with zero page errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("#about")).toBeVisible();
    await expect(page.locator("#work")).toBeVisible();
    await expect(page.locator("#experience")).toBeVisible();
    await expect(page.locator("#education")).toBeVisible();
    await expect(page.locator("#skills")).toBeVisible();
    await expect(page.locator("#faq")).toBeVisible();
    await expect(page.locator("#contact")).toBeVisible();

    // Ensure zero horizontal overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(hasOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test("filters Skills by category and expands FAQ accordion", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const backendTab = page.getByRole("tab", { name: "Backend" });
    await backendTab.scrollIntoViewIfNeeded();
    await backendTab.click();
    await expect(backendTab).toHaveAttribute("aria-selected", "true");
    await expect(
      page.locator('#skills [role="tabpanel"]').getByText("Prisma ORM"),
    ).toBeVisible();

    const faqSection = page.locator("#faq");
    await faqSection.scrollIntoViewIfNeeded();
    const triggers = faqSection.locator("button[data-radix-collection-item]");
    const count = await triggers.count();
    expect(count).toBeGreaterThan(1);
    await triggers.nth(1).click();
    await expect(triggers.nth(1)).toHaveAttribute("data-state", "open");
  });

  test("navigates to /projects archive, filters, and opens a Case Study detail page", async ({
    page,
  }) => {
    await page.goto("/projects", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /complete project index/i,
    );

    const searchBox = page.getByPlaceholder(/search title or stack/i);
    await searchBox.fill("Duniatex");
    await expect(
      page.getByRole("heading", { name: /duniatex group corporate website/i }),
    ).toBeVisible();

    await page
      .getByRole("link", { name: /duniatex group corporate website/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/projects\/duniatex-corporate-website/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /duniatex group corporate website/i,
    );
    await expect(page.getByText(/engineering highlights/i)).toBeVisible();
  });

  test("serves robots.txt, sitemap.xml, and editorial 404 for unknown slug", async ({
    page,
    request,
  }) => {
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain("Disallow: /admin");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    expect(await sitemapRes.text()).toContain("/projects/duniatex-corporate-website");

    const notFoundRes = await page.goto("/projects/non-existent-case-study-xyz");
    expect(notFoundRes?.status()).toBe(404);
    await expect(page.getByText(/page not found/i)).toBeVisible();
  });

  test("honors prefers-reduced-motion cleanly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(page.locator("#contact")).toBeVisible();
  });
});

