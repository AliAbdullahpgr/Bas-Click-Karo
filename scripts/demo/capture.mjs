import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..', '..');
const manifestPath = resolve(root, 'video', 'manifest.generated.json');
const publicManifestPath = resolve(root, 'public', 'demo', 'manifest.json');
const rawDir = resolve(root, 'public', 'demo', 'raw');
const outputVideo = resolve(rawDir, 'demo.webm');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

const delay = (ms) => new Promise((resolveDelay) => setTimeout(resolveDelay, ms));

async function waitForServer(url, timeout = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await delay(250);
  }
  throw new Error(`Server did not start at ${url}`);
}

async function closeChat(page) {
  const close = page.getByRole('button', {name: 'Close conversation'});
  if (await close.isVisible().catch(() => false)) await close.click();
}

async function closeGossip(page) {
  const close = page.getByRole('button', {name: 'Close Mohalla Gossip'});
  if (await close.isVisible().catch(() => false)) await close.click();
}

const actions = {
  intro: async (page) => {
    await page.mouse.move(960, 520);
    await delay(900);
  },
  chai_ride: async (page) => {
    await page.getByRole('button', {name: 'Have chai'}).click();
    await delay(520);
    await page.locator('.character-chat').getByRole('button', {name: /Kadak bana/}).click();
    await delay(650);
    await closeChat(page);
    await page.getByRole('button', {name: 'Ride the rickshaw'}).click();
    await delay(620);
    await page.locator('.character-chat').getByRole('button', {name: /Bas ghoomna hai/}).click();
    await delay(950);
  },
  uncle_blackout: async (page) => {
    await closeChat(page);
    await page.getByRole('button', {name: 'Talk to uncle'}).click();
    await delay(600);
    await page.locator('.character-chat').getByRole('button', {name: /Aap rishta de do/}).click();
    await delay(800);
    await closeChat(page);
    await page.getByRole('button', {name: 'Touch electricity pole'}).click();
    await delay(1500);
  },
  gossip_cat: async (page) => {
    await delay(900);
    await page.getByRole('button', {name: 'Open Mohalla Gossip'}).click();
    await delay(450);
    await page.getByRole('button', {name: /Bijli ka kya scene hai/}).click();
    await delay(1300);
    await closeGossip(page);
    await page.getByRole('button', {name: 'Pet the cat'}).click();
    await delay(400);
    await page.getByRole('textbox', {name: 'Message the cat'}).fill('Billo, thoughts?');
    await page.getByRole('button', {name: 'Send message to cat'}).click();
    await delay(700);
  },
  cricket_chaos: async (page) => {
    await closeChat(page);
    await page.getByRole('button', {name: 'Pick up cricket bat'}).click();
    await delay(450);
    const targets = page.locator('.emoji-field button');
    for (let index = 0; index < 5; index += 1) {
      await targets.nth(index).click({force: true});
      await delay(180);
    }
    await page.getByRole('button', {name: 'Put down cricket bat'}).click();
    await delay(400);
    await page.locator('.red-button').click();
    await delay(1000);
  },
  quiz: async (page) => {
    await page.getByRole('button', {name: /Pakistani test/}).click();
    await delay(380);
    await page.getByRole('button', {name: /Perfect karak/}).click();
    await page.getByRole('button', {name: /Agla sawaal/}).click();
    await delay(330);
    await page.getByRole('button', {name: /haven.*left home yet/i}).click();
    await page.getByRole('button', {name: /Agla sawaal/}).click();
    await delay(330);
    await page.getByRole('button', {name: /room se bahar/}).click();
    await page.getByRole('button', {name: /Mera result dikhao/}).click();
    await delay(1500);
  },
};

await mkdir(rawDir, {recursive: true});
const server = spawn(process.execPath, ['scripts/serve.mjs'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
});
server.stdout.on('data', (chunk) => process.stdout.write(chunk));
server.stderr.on('data', (chunk) => process.stderr.write(chunk));

let browser;
try {
  await waitForServer('http://127.0.0.1:3000');
  const captureStarted = Date.now();
  browser = await chromium.launch({headless: true});
  const context = await browser.newContext({
    viewport: {width: manifest.width, height: manifest.height},
    deviceScaleFactor: 1,
    recordVideo: {dir: rawDir, size: {width: manifest.width, height: manifest.height}},
    showActions: {duration: 650, position: 'top-right', fontSize: 20, cursor: 'pointer'},
  });
  const page = await context.newPage();
  const pageCreated = Date.now();
  await page.goto('http://127.0.0.1:3000', {waitUntil: 'domcontentloaded', timeout: 30000});
  await page.getByRole('button', {name: 'Have chai'}).waitFor({state: 'visible'});
  await page.addStyleTag({content: '.street-cameo{display:none!important}'});
  await page.waitForTimeout(700);
  manifest.videoTrimStart = Math.max(0, (Date.now() - pageCreated) / 1000);
  console.log(`Capture content starts at ${manifest.videoTrimStart.toFixed(2)}s`);

  for (const scene of manifest.scenes) {
    const sceneStarted = Date.now();
    console.log(`Capturing ${scene.id} (${scene.duration.toFixed(1)}s)`);
    await actions[scene.id](page);
    const elapsed = (Date.now() - sceneStarted) / 1000;
    if (elapsed < scene.duration) await delay((scene.duration - elapsed) * 1000);
  }

  const video = page.video();
  await page.close();
  await context.close();
  if (!video) throw new Error('Playwright did not create a video');
  await video.saveAs(outputVideo);
  manifest.captureWallTime = Math.round((Date.now() - captureStarted) / 100) / 10;
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  await writeFile(publicManifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Recorded ${outputVideo}`);
} finally {
  if (browser) await browser.close().catch(() => {});
  server.kill();
}
