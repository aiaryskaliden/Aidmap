import { expect, test } from "@playwright/test";

test("old directory searches open a complete profile in Explore", async ({
  page,
}) => {
  await page.goto("/explore/directory?q=Stanford");
  await expect(page).toHaveURL(/explore\?q=Stanford/);
  await expect(page.getByLabel("Search universities")).toHaveValue("Stanford");
  const row = page
    .getByRole("article")
    .filter({ hasText: "Stanford University" });
  await expect(row).toContainText("3.6%");
  await expect(row).toContainText("68,544");
  await expect(row.locator("img").first()).toHaveJSProperty("complete", true);
  await row
    .getByRole("link", { name: "View Stanford University profile" })
    .click();
  await expect(page).toHaveURL(/universities\/ipeds-243744/);
  await expect(
    page.getByRole("heading", { name: "Stanford University", exact: true }),
  ).toBeVisible();
});
