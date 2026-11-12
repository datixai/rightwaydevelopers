// Records the new Right Way website (running locally) on a laptop-size and a phone-size screen,
// plus stills of the current live site for the before/after scene.
// Each clip -> work/clips/<name>/NNNN.jpg + meta.json ({t0, frames:[{t,file}], taps:[{t,x,y}]})
// Nothing is typed into or sent from any form.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const SITE = "http://localhost:3010";
const OLD = "https://rightwaydevelopersandrealestate.com";
const OUT = path.resolve("work/clips");
const only = process.argv.slice(2);
const want = (n) => !only.length || only.includes(n);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--autoplay-policy=no-user-gesture-required", "--hide-scrollbars"] });
// 1260 wide keeps the desktop layout but hides the phone number in the nav bar
const desk = await (await browser.newContext({ viewport: { width: 1260, height: 788 }, deviceScaleFactor: 1 })).newPage();
const phone = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();

/** Screenshot loop while `fn` runs. */
async function record(name, page, fn) {
  const dir = path.join(OUT, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const clip = { t0: Date.now() / 1000, frames: [], taps: [] };
  let on = true;
  const loop = (async () => {
    while (on) {
      const t = Date.now() / 1000;
      const file = String(clip.frames.length).padStart(4, "0") + ".jpg";
      try {
        await page.screenshot({ path: path.join(dir, file), type: "jpeg", quality: 90 });
        clip.frames.push({ t, file });
      } catch {}
    }
  })();
  await fn(clip);
  on = false;
  await loop;
  clip.t1 = Date.now() / 1000;
  fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify(clip, null, 1));
  console.log(`clip ${name}: ${clip.frames.length} frames, ${(clip.t1 - clip.t0).toFixed(1)}s`);
}

async function tap(page, clip, loc, pause = 0) {
  await loc.waitFor({ state: "visible", timeout: 15000 });
  const b = await loc.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  clip.taps.push({ t: Date.now() / 1000, x, y });
  await page.mouse.down();
  await sleep(90);
  await page.mouse.up();
  if (pause) await sleep(pause);
}
// Smooth wheel scrolling (Lenis eases it like a real visitor)
async function scroll(page, dy, ms) {
  const vp = page.viewportSize();
  await page.mouse.move(vp.width / 2, vp.height / 2);
  const steps = Math.round(ms / 16);
  for (let i = 0; i < steps; i++) {
    const a = (1 - Math.cos((Math.PI * (i + 1)) / steps)) / 2 - (1 - Math.cos((Math.PI * i) / steps)) / 2;
    await page.mouse.wheel(0, dy * a);
    await sleep(16);
  }
  await sleep(250);
}
const topOf = (page, sel) => page.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().top ?? null, sel);
async function go(page, url, ms = 2200) {
  await page.goto(url, { waitUntil: "load", timeout: 90000 });
  await sleep(ms);
}
async function placeAt(page, url, sel, offset = 0) {
  await go(page, url, 1200);
  for (let i = 0; i < 8; i++) {
    const top = await topOf(page, sel);
    if (top === null || Math.abs(top - offset) < 20) break;
    await scroll(page, top - offset, 600);
    await sleep(400);
  }
  await sleep(1200);
}

// Warm the cache so photos and the hero video are ready on camera
for (const p of [desk, phone]) {
  for (const u of ["/", "/properties", "/property/500-sq-yds-modern-designer-villa-in-bahria-town", "/property/luxury-2-bed-furnished-apartment-in-dha-phase-2", "/build-with-us"]) {
    await go(p, SITE + u, 600);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } });
  }
}

// ---------------------------------------------------------------- before: the current live site
if (want("old_d")) {
  await go(desk, OLD + "/", 4000);
  await record("old_d", desk, async () => { await sleep(1500); });
}
if (want("old_m")) {
  await go(phone, OLD + "/", 4000);
  await record("old_m", phone, async () => { await sleep(1500); });
}

// ---------------------------------------------------------------- after: the new site
if (want("d_hero")) {
  await go(desk, SITE + "/", 2800);
  await record("d_hero", desk, async () => { await sleep(5200); });
}
if (want("m_hero")) {
  await go(phone, SITE + "/", 2800);
  await record("m_hero", phone, async (c) => {
    await sleep(1800);
    await tap(phone, c, phone.getByRole("tab", { name: "Rent" }), 1200);
    await tap(phone, c, phone.getByRole("tab", { name: "Build" }), 1500);
  });
}
if (want("d_services")) {
  await placeAt(desk, SITE + "/", "main section:nth-of-type(2)", 40);
  await record("d_services", desk, async () => {
    await sleep(1200);
    await scroll(desk, 900, 2600);
    await sleep(1800);
  });
}
if (want("d_filter")) {
  await go(desk, SITE + "/properties", 1500);
  await scroll(desk, 340, 700);
  await sleep(900);
  await record("d_filter", desk, async (c) => {
    await sleep(700);
    await tap(desk, c, desk.getByRole("tab", { name: "For Rent" }), 1300);
    await tap(desk, c, desk.locator("aside").getByRole("button", { name: "Mosque Nearby" }), 1100);
    await tap(desk, c, desk.locator("aside").getByRole("button", { name: "Central Air Conditioning / Heating" }), 1500);
    await tap(desk, c, desk.getByRole("tab", { name: "All" }), 1300);
  });
}
if (want("m_menu")) {
  await go(phone, SITE + "/", 1500);
  await record("m_menu", phone, async (c) => {
    await sleep(500);
    await tap(phone, c, phone.getByLabel("Open menu"), 1300);
    await tap(phone, c, phone.locator('a[href="/properties?purpose=sale"]').locator("visible=true").first(), 0);
    await phone.waitForURL("**/properties?purpose=sale");
    await sleep(1500);
    await scroll(phone, 520, 1300);
    await sleep(900);
  });
}
if (want("d_detail")) {
  await go(desk, SITE + "/property/500-sq-yds-modern-designer-villa-in-bahria-town", 1800);
  await record("d_detail", desk, async (c) => {
    await sleep(900);
    await tap(desk, c, desk.getByLabel("Next photo"), 1100);
    await tap(desk, c, desk.getByLabel("Next photo"), 1100);
    await scroll(desk, 640, 1600);
    await sleep(1300);
  });
}
if (want("m_detail")) {
  await go(phone, SITE + "/property/luxury-2-bed-furnished-apartment-in-dha-phase-2", 1800);
  await scroll(phone, 160, 500);
  await record("m_detail", phone, async (c) => {
    await sleep(800);
    await tap(phone, c, phone.getByLabel("Next photo"), 1000);
    await tap(phone, c, phone.getByLabel("Next photo"), 1000);
    await scroll(phone, 560, 1500);
    await sleep(1200);
  });
}
if (want("d_build")) {
  await go(desk, SITE + "/build-with-us", 2200);
  await record("d_build", desk, async () => {
    await sleep(1200);
    await scroll(desk, 760, 1800);
    await sleep(800);
    await scroll(desk, 700, 1600);
    await sleep(900);
  });
}
if (want("m_build")) {
  await placeAt(phone, SITE + "/build-with-us", "#quote", 0);
  await record("m_build", phone, async () => {
    await sleep(600);
    await scroll(phone, 700, 1800);
    await sleep(1500);
  });
}

await browser.close();
