import { expect, test } from "@playwright/test";

test("Maple can open a directory record without presenting admission estimates", async ({
  page,
}) => {
  await page.goto("/advisor");
  await page
    .getByRole("textbox", { name: "Ask a question" })
    .fill("Stanford University acceptance rate?");
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.getByText(/2023–24 according to NCES/)).toBeVisible();
  await page.getByRole("link", { name: "View directory record" }).click();
  await expect(page.getByLabel("Search directory")).toHaveValue(
    "Stanford University",
  );
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("Explore carries search into the NCES directory and keeps separate bookmarks", async ({
  page,
}) => {
  await page.goto("/explore");
  await page.getByLabel("Search universities").fill("Stanford");
  await page.getByRole("link", { name: /more US universities/ }).click();
  await expect(page.getByLabel("Search directory")).toHaveValue("Stanford");
  await page.getByLabel("State or territory").selectOption("CA");
  await page.getByLabel("Field of study").selectOption("engineering");
  const school = page
    .getByRole("article")
    .filter({ hasText: "Stanford University" });
  await expect(
    school.getByRole("link", { name: /NCES record/ }),
  ).toHaveAttribute("href", /id=243744$/);
  await school.getByRole("button", { name: /Bookmark/ }).click();
  await page.reload();
  await page.getByRole("button", { name: /Saved \(1\)/ }).click();
  await page.getByLabel("Search directory").fill("");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(
    school.getByRole("button", { name: /Bookmark/ }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
