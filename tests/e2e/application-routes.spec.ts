import { expect, test } from "@playwright/test";
import { applicationRoutes } from "../../lib/studio/application-routes";

test("each application route opens its portal and retains a separate preparation checklist", async ({
  page,
}) => {
  for (const route of applicationRoutes) {
    await page.goto(route.href);
    await expect(
      page.getByRole("heading", { name: route.name, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Open official portal" }),
    ).toHaveAttribute("href", route.portal);
    const progress = page.getByRole("progressbar", {
      name: "Preparation checklist",
    });
    await expect(progress).toHaveAttribute("value", "0");
    await page
      .getByRole("checkbox", { name: route.steps[0].label[0], exact: true })
      .check();
    await expect(progress).toHaveAttribute("value", "1");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto(applicationRoutes[0].href);
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await page.getByRole("checkbox").first().focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
});

test("application instructions open a contextual tutor and handle a follow-up", async ({
  page,
}) => {
  await page.goto("/applications/mit");
  const testing = page.locator("#testing");
  await testing.getByText("How to fill this in", { exact: true }).click();
  await expect(
    testing.getByText(/self-report SAT or ACT scores/),
  ).toBeVisible();
  await expect(
    testing.getByRole("link", { name: "Official instructions" }),
  ).toHaveAttribute(
    "href",
    "https://mitadmissions.org/apply/firstyear/tests-scores/",
  );
  await testing
    .getByRole("link", { name: "Ask Maple about this step" })
    .click();
  await expect(
    page.getByRole("link", {
      name: "MIT · Prepare your SAT or ACT information",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.getByText(/self-report SAT or ACT scores/)).toBeVisible();
  await page.getByRole("button", { name: "Can you show an example?" }).click();
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(
    page.getByText(/date and section scores from one actual score report/),
  ).toBeVisible();
  await page.goto("/studio?view=essays");
  await page
    .getByRole("link", { name: "Ask Maple about this section" })
    .click();
  await expect(page.getByRole("link", { name: "Essay draft" })).toBeVisible();
  const question = page.getByRole("textbox", { name: "Ask a question" });
  await question.fill("Можешь показать пример?");
  await question.press("Enter");
  await expect(page.getByText(/эксперимент не удался/)).toBeVisible();
});

test("drafts are private to each route and tools only fill accepted fields", async ({
  page,
}) => {
  await page.goto("/applications/ucas");
  await page.evaluate(() =>
    localStorage.setItem(
      "aidmap:v1",
      JSON.stringify({
        version: 2,
        profile: null,
        compare: [],
        saved: [],
        savedFunding: [],
        scenarios: [],
        theme: "light",
        studio: {
          name: "Test Student",
          school: "North School",
          qualification: "IB",
          cv: null,
          essays: [],
          activities: [],
        },
      }),
    ),
  );
  await page.reload();
  await page.getByRole("button", { name: /Fill from my profile/ }).click();
  const name = page.getByLabel("Full name");
  await expect(name).toHaveValue("");
  await page
    .getByRole("button", { name: "Accept", exact: true })
    .first()
    .click();
  await expect(name).toHaveValue("Test Student");
  await page.getByLabel("Preferred name").fill("Test");
  await page.reload();
  await expect(name).toHaveValue("Test Student");
  await expect(page.getByLabel("Preferred name")).toHaveValue("Test");
  await page
    .getByLabel("Ask Maple", { exact: true })
    .fill("Which fields are missing?");
  await page.getByLabel("Ask Maple", { exact: true }).press("Enter");
  await expect(
    page.locator("aside").getByText("Contact email", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Preview draft/ }).click();
  await expect(page.getByRole("button", { name: /Save PDF/ })).toBeVisible();
  await page.goto("/applications/mit");
  await expect(name).toHaveValue("");
});
