import { test, expect, type Page } from "@playwright/test";

async function switchRole(page: Page, title: RegExp) {
  await page.getByRole("button", { name: "Switch demo role" }).click();
  await page.getByRole("menuitem", { name: title }).click();
}

test.describe("Vital Link: Demo role switcher", () => {
  test("walks every role from the login page without signing out", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Explore as Triage Nurse" }).click();
    await page.waitForURL("/triage");
    await expect(page.getByText("Step 1 of 4:")).toBeVisible();

    await switchRole(page, /Site Manager/);
    await page.waitForURL("/ops");
    await expect(
      page.getByRole("heading", { name: "Bed bureau", level: 1 })
    ).toBeVisible();
    await expect(page.getByText("Step 2 of 4:")).toBeVisible();

    await switchRole(page, /Ward Doctor/);
    await page.waitForURL("/ward");
    await expect(page.getByRole("heading", { name: "Wards", level: 1 })).toBeVisible();

    // The current role is shown as selected and cannot be re-chosen.
    await page.getByRole("button", { name: "Switch demo role" }).click();
    await expect(
      page.getByRole("menuitem", { name: /Ward Doctor/ })
    ).toHaveAttribute("data-disabled");
    await page.keyboard.press("Escape");

    await switchRole(page, /Cleaning Staff/);
    await page.waitForURL("/cleaning");
    await expect(
      page.getByRole("heading", { name: "Cleaning", level: 1 })
    ).toBeVisible();
  });

  test("switching role is a real sign-in: access control still applies", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Explore as Cleaning Staff" }).click();
    await page.waitForURL("/cleaning");

    await page.goto("/ops");
    await page.waitForURL("/forbidden");
    await expect(
      page.getByRole("heading", { name: "Access restricted" })
    ).toBeVisible();
  });
});
