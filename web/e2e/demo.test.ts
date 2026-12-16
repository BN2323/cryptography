// End-to-end test: the whole demo in a real browser, with the real Qiskit backend.
// Start the backend and the website first (see README), then run: npm run e2e
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium, type Browser, type Page } from "playwright-core";

const SITE = process.env.E2E_SITE ?? "http://localhost:3000";
let browser: Browser;
let page: Page;

before(async () => {
  browser = await chromium.launch({ channel: "chrome" });
  page = await browser.newPage();
  await page.goto(SITE);
});

after(() => browser.close());

async function run({ eve, noise, qubits = 2048 }: { eve: number; noise: number; qubits?: number }) {
  await page.getByRole("link", { name: "Run BB84" }).first().click();
  await page.locator("input[type=range]").nth(0).fill(String(eve));
  await page.locator("input[type=range]").nth(1).fill(String(noise));
  await page.locator("label.choice", { hasText: qubits.toLocaleString("en-US") }).click();
  await page.getByRole("button", { name: "Run BB84" }).click();
  const outcome = page.locator("[data-outcome]");
  await outcome.waitFor({ timeout: 60_000 });
  return outcome.innerText();
}

async function messagePage() {
  await page.getByRole("link", { name: "Send a message", exact: true }).click();
  await page.waitForURL("**/message");
  return page.locator(".letter").first().innerText();
}

test("the message page is blocked before any run", async () => {
  assert.match(await messagePage(), /not made a key yet/);
});

test("with no Eve and little noise, Alice and Bob get a safe key", async () => {
  assert.match(await run({ eve: 0, noise: 2 }), /KEY SAFE/);
});

test("Bob decrypts Alice's message with his own key", async () => {
  await messagePage();
  await page.locator("textarea").fill("Hello Bob សួស្តី");
  await page.getByRole("button", { name: /Encrypt/ }).click();
  await page.getByRole("button", { name: "Decrypt" }).click();
  assert.equal(await page.getByRole("status").innerText(), "Hello Bob សួស្តី");
});

test("when Eve intercepts everything, they abort and no message can be sent", async () => {
  assert.match(await run({ eve: 100, noise: 0 }), /ABORTED/);
  assert.match(await messagePage(), /did not make a safe key/);
});

test("512 qubits are too few for a 256-bit key", async () => {
  assert.match(await run({ eve: 0, noise: 0, qubits: 512 }), /TOO SHORT/);
});

test("an error can be opened as a Qiskit circuit with Eve's measurement", async () => {
  await run({ eve: 100, noise: 0, qubits: 1024 });
  await page.locator("label.choice", { hasText: "Errors" }).click();
  await page.locator("tbody button").first().click();
  const drawing = page.locator("pre");
  await page.waitForFunction(() => !document.querySelector("pre")?.textContent?.includes("Drawing"));
  assert.equal((await drawing.innerText()).match(/M/g)?.length, 2);
});
