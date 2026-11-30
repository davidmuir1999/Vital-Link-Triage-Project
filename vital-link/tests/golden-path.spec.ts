import { test, expect, type Page } from "@playwright/test";
import { faker } from "@faker-js/faker";

const UNIQUE_LAST_NAME = `Test-${Date.now()}`;
const EAU = "Emergency Assessment (EAU)";

// The E2E suite runs against a shared database, so the target bed is
// whichever Emergency Assessment bed is free at run time.
let assignedBedLabel = "";

async function signIn(page: Page, email: string, landing: string) {
  await page.goto("/login");
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', "password");
  await page.click('button[type="submit"]');
  await page.waitForURL(landing);
}

async function signOut(page: Page) {
  await page.goto("/api/auth/signout");
  await page.getByRole("button", { name: /sign out/i }).click();
}

test.describe("Vital Link: Golden Path Lifecycle", () => {
  test("Full Patient Lifecycle: Triage -> Ward -> Discharge -> Clean Bed", async ({
    page,
  }) => {
    test.setTimeout(120000);

    await test.step("Triage Nurse admits a new patient", async () => {
      await signIn(page, "triagenurse@nhs.net", "/triage");

      await page.fill('input[name="firstName"]', faker.person.firstName());
      await page.fill('input[name="lastName"]', UNIQUE_LAST_NAME);
      await page.fill(
        'input[name="nhsNumber"]',
        faker.string.numeric({ length: { min: 10, max: 10 } })
      );
      await page.fill('input[name="dob"]', "1985-06-15");

      await page.getByRole("combobox", { name: "Gender" }).click();
      await page.getByRole("option", { name: "Male", exact: true }).click();

      await page.fill('input[name="respiratoryRate"]', "16");
      await page.fill('input[name="oxygenSat"]', "98");
      await page.fill('input[name="temperature"]', "36.8");
      await page.fill('input[name="bpSystolic"]', "120");
      await page.fill('input[name="heartRate"]', "72");

      await page.getByRole("combobox", { name: "Consciousness" }).click();
      await page.getByRole("option", { name: "Alert", exact: true }).click();
      // Radix returns focus to the trigger as the listbox closes; wait for
      // that before focusing the complaints search, or it steals focus back.
      await expect(page.getByRole("listbox")).toBeHidden();

      await page.locator("#complaints").click();
      await page.locator("#complaints").fill("Chest");
      await page.getByText("Chest pain", { exact: true }).click();

      await page.click('button[type="submit"]');
      await expect(page.getByText("Patient Admitted")).toBeVisible();

      await signOut(page);
    });

    await test.step("Site Manager assigns bed and runs simulation", async () => {
      await signIn(page, "manager@nhs.net", "/ops");

      const patientCard = page.getByRole("button", {
        name: new RegExp(UNIQUE_LAST_NAME),
      });

      const targetBed = page
        .getByRole("region", { name: EAU })
        .locator('[data-bed-status="AVAILABLE"]')
        .first();

      assignedBedLabel = (await targetBed.getAttribute("data-bed-label")) ?? "";
      expect(assignedBedLabel).toMatch(/^Bed \d+$/);

      const targetBox = await targetBed.boundingBox();
      if (!targetBox) {
        throw new Error("Could not find target bed bounding box");
      }

      await page.evaluate(() => {
        document.body.style.userSelect = "none";
      });

      await patientCard.hover();
      await page.mouse.down();
      await patientCard.dispatchEvent("pointerdown", { button: 0 });
      await page.waitForTimeout(100);

      const dropX = targetBox.x + targetBox.width / 2;
      const dropY = targetBox.y + targetBox.height / 2;

      await page.mouse.move(dropX, dropY, { steps: 20 });
      await page.mouse.move(dropX - 5, dropY, { steps: 2 });
      await page.mouse.move(dropX + 5, dropY, { steps: 2 });
      await page.mouse.move(dropX, dropY, { steps: 2 });
      await page.waitForTimeout(200);

      await patientCard.dispatchEvent("pointerup");
      await page.mouse.up();

      await page.evaluate(() => {
        document.body.style.userSelect = "";
      });

      await expect(page.getByText("Patient moved successfully")).toBeVisible();

      await page.getByRole("button", { name: /God Mode/i }).click();
      const stop = page.getByRole("button", { name: /Simulation active/i });
      await expect(stop).toBeVisible();
      await stop.click();

      await signOut(page);
    });

    await test.step("Doctor edits vitals and discharges patient", async () => {
      await signIn(page, "doctor@nhs.net", "/ward");

      await page.getByRole("link", { name: new RegExp(EAU.replace(/[()]/g, "\\$&")) }).click();

      await page
        .getByRole("button", { name: new RegExp(`Open record for ${UNIQUE_LAST_NAME}`) })
        .click();

      await page.getByRole("button", { name: /Update vitals/i }).click();
      await page.fill('input[name="heartRate"]', "140");
      await page.fill('input[name="oxygenSat"]', "90");
      await page.getByRole("button", { name: /Save vitals/i }).click();
      await expect(page.getByText("Vitals saved")).toBeVisible();

      await page.keyboard.press("Escape");

      await page.getByRole("button", { name: `Actions for ${assignedBedLabel}` }).click();
      await page.getByRole("menuitem", { name: /Discharge patient/i }).click();
      await page.getByRole("button", { name: "Discharge", exact: true }).click();

      await expect(page.getByText("discharged")).toBeVisible();

      await signOut(page);
    });

    await test.step("Cleaner sanitizes the discharged bed", async () => {
      await signIn(page, "cleaner@nhs.net", "/cleaning");

      const markClean = page
        .getByRole("region", { name: EAU })
        .getByRole("button", { name: `Mark ${assignedBedLabel} clean` });

      await expect(markClean).toBeVisible();
      await markClean.click();

      await expect(page.getByText("Bed marked as available")).toBeVisible();

      await signOut(page);
    });
  });
});
