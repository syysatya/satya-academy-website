// Smoke test: every main page opens with no JavaScript errors, for visitors and for each role.
import { test, expect } from "@playwright/test";

function watchErrors(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => { if (r.status() >= 500) errors.push(r.status() + " " + r.url()); });
  return errors;
}
async function login(page, user, pass) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(user);
  await page.getByLabel("Password").fill(pass);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 });
}

test.describe("visitors", () => {
  for (const [path, text] of [["/", "Expert math tutoring"], ["/tools/", "Math Tools"], ["/about", "About us"], ["/login", "Log in to Satya Academy"], ["/tools/arithmetic/satya-calculator", "Satya Calc 84"]]) {
    test("opens " + path, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(path);
      await expect(page.getByText(text).first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
  test("Satya Calc 84 draws a polar graph", async ({ page }) => {
    await page.goto("/tools/lib/ti84/embed.html");
    const key = (name) => page.getByRole("button", { name, exact: true }).click();
    await key("mode"); for (let i = 0; i < 4; i++) await key("Down"); await key("Right"); await key("Right"); await key("enter");
    await key("y="); await key("4"); await key("sin"); await key("2"); await key("X,T,θ,n"); await key(")"); await key("graph");
    const inked = await page.locator("canvas.sc84-cv").evaluate((cv) => { const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 150 && d[i] < 90) n++; return n; });
    expect(inked).toBeGreaterThan(200); // blue curve pixels
  });
});

const ROLES = [
  ["admin", "ADMIN", ["Reports & analytics", "People hub", "Teachers", "Trial requests"]],
  ["teacher", "TEACHER", []],
  ["student", "STUDENT", []],
  ["parent", "PARENT", []],
];
for (const [role, key, tabs] of ROLES) {
  test.describe(role, () => {
    test.skip(!process.env[key + "_USER"] || !process.env[key + "_PASS"], "add " + key + "_USER and " + key + "_PASS to tests/e2e/.env");
    test(role + " dashboard opens with no errors", async ({ page }) => {
      const errors = watchErrors(page);
      await login(page, process.env[key + "_USER"], process.env[key + "_PASS"]);
      await expect(page.getByRole("button", { name: /log out/i }).first()).toBeVisible();
      for (const t of tabs) { await page.getByRole("tab", { name: new RegExp(t) }).first().click(); await page.waitForTimeout(800); }
      expect(errors).toEqual([]);
    });
  });
}
