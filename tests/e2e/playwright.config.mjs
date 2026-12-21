// End-to-end checks of the test site in a real browser.  Run:  npx playwright test -c tests/e2e
import { readFileSync, existsSync } from "node:fs";
const envFile = new URL(".env", import.meta.url);
if (existsSync(envFile)) for (const line of readFileSync(envFile, "utf8").split("\n")) { const m = line.match(/^([A-Z_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim(); }
export default { testDir: ".", timeout: 45000, retries: 1, reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: process.env.SITE || "https://satya-academy-staging.syysatya.workers.dev", screenshot: "only-on-failure", trace: "retain-on-failure" },
  projects: [{ name: "desktop", use: { viewport: { width: 1280, height: 860 } } }, { name: "phone", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }] };
