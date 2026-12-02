import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';

export const ARTIFACTS = join(process.cwd(), 'e2e', '.artifacts');

export type Rect = { x: number; y: number; w: number; h: number };

export type NodeInfo = {
  tag: string;
  role: string | null;
  text: string;
  rect: Rect;
  color: string;
  background: string;
  /** First non-transparent background behind this node (white if none). */
  effectiveBg: string;
  borderColor: string;
  borderWidth: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  letterSpacing: string;
  borderRadius: string;
  opacity: string;
  shadow: string;
  clipped: boolean;
};

export type ScreenSnapshot = {
  title: string;
  text: string;
  nodes: NodeInfo[];
  viewport: { w: number; h: number };
  scroll: { w: number; h: number };
  horizontalOverflow: boolean;
};

/**
 * Waits until the Metro bundle has mounted real UI. The dev server returns 200
 * long before React renders, so `goto` alone is not enough. The splash screen
 * also renders first, so callers should pass the text they expect on the target
 * screen — otherwise a fast run captures the splash.
 */
export async function openApp(
  page: Page,
  opts: { awaitText?: string; path?: string } = {},
): Promise<void> {
  const { awaitText, path = '/' } = opts;
  await page.goto(path, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  await page.locator('#root').waitFor({ state: 'attached' });
  await page.waitForFunction(
    () => {
      const root = document.getElementById('root');
      return !!root && root.querySelectorAll('*').length > 10;
    },
    undefined,
    { timeout: 180_000 },
  );

  if (awaitText) {
    await page.getByText(awaitText, { exact: true }).first().waitFor({ timeout: 180_000 });
  }
  await waitForStableScreen(page);

  // Let fonts settle so measured text widths are final.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
}

/** Polls until the visible text has been unchanged for `settleMs`. */
export async function waitForStableScreen(page: Page, settleMs = 900, timeout = 180_000): Promise<string> {
  const start = Date.now();
  let last = '';
  let since = Date.now();
  while (Date.now() - start < timeout) {
    const text = await page.evaluate(() => (document.getElementById('root')?.innerText ?? '').trim());
    if (text !== last) {
      last = text;
      since = Date.now();
    } else if (text && Date.now() - since >= settleMs) {
      return text;
    }
    await page.waitForTimeout(150);
  }
  return last;
}

/**
 * Everything a text-only agent can perceive about the current screen: text,
 * geometry, computed styles, and clipping. Styled containers are included even
 * when they hold no text, because surfaces (cards, sheets, pills) live there.
 */
export async function snapshot(page: Page): Promise<ScreenSnapshot> {
  return page.evaluate(() => {
    const root = document.getElementById('root') ?? document.body;
    const r2 = (n: number) => Math.round(n * 100) / 100;

    const nodes: NodeInfo[] = [];
    for (const el of Array.from(root.querySelectorAll<HTMLElement>('*'))) {
      // Expo injects a fast-refresh badge and (on errors) a dev overlay outside
      // the app tree. They are not product UI and must not be measured.
      if (el.closest('.__expo_fast_refresh, #expo-dev-overlay')) continue;

      const direct = Array.from(el.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent ?? '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      const role = el.getAttribute('role');
      const isMedia = ['IMG', 'SVG', 'CANVAS', 'INPUT', 'TEXTAREA'].includes(el.tagName);
      const cs = getComputedStyle(el);
      const hasSurface =
        cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
        parseFloat(cs.borderWidth) > 0 ||
        cs.boxShadow !== 'none';
      if (!direct && !role && !isMedia && !hasSurface) continue;

      const box = el.getBoundingClientRect();
      if (box.width === 0 && box.height === 0) continue;

      // Composite the real background behind this node so contrast is honest.
      let bgNode: HTMLElement | null = el;
      let effectiveBg = 'rgb(255, 255, 255)';
      while (bgNode) {
        const bg = getComputedStyle(bgNode).backgroundColor;
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
          effectiveBg = bg;
          break;
        }
        bgNode = bgNode.parentElement;
      }

      nodes.push({
        tag: el.tagName.toLowerCase(),
        role,
        text: direct.slice(0, 140),
        rect: { x: r2(box.x), y: r2(box.y), w: r2(box.width), h: r2(box.height) },
        color: cs.color,
        background: cs.backgroundColor,
        effectiveBg,
        borderColor: cs.borderColor,
        borderWidth: cs.borderWidth,
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        borderRadius: cs.borderRadius,
        opacity: cs.opacity,
        shadow: cs.boxShadow,
        clipped: direct.length > 0 && el.scrollWidth > el.clientWidth + 1,
      });
    }

    return {
      title: document.title,
      text: (root.innerText ?? '').trim(),
      nodes,
      viewport: { w: window.innerWidth, h: window.innerHeight },
      scroll: { w: root.scrollWidth, h: root.scrollHeight },
      horizontalOverflow: root.scrollWidth > window.innerWidth + 1,
    };
  });
}

/** Style + geometry for a single element found by exact text. */
export async function describeText(page: Page, text: string): Promise<NodeInfo> {
  const locator = page.getByText(text, { exact: true }).first();
  await locator.waitFor({ state: 'visible' });
  return locator.evaluate((el) => {
    const r2 = (n: number) => Math.round(n * 100) / 100;
    const cs = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    let bgNode: Element | null = el;
    let effectiveBg = 'rgb(255, 255, 255)';
    while (bgNode) {
      const bg = getComputedStyle(bgNode).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        effectiveBg = bg;
        break;
      }
      bgNode = bgNode.parentElement;
    }
    return {
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute('role'),
      text: (el.textContent ?? '').trim().slice(0, 140),
      rect: { x: r2(box.x), y: r2(box.y), w: r2(box.width), h: r2(box.height) },
      color: cs.color,
      background: cs.backgroundColor,
      effectiveBg,
      borderColor: cs.borderColor,
      borderWidth: cs.borderWidth,
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      lineHeight: cs.lineHeight,
      letterSpacing: cs.letterSpacing,
      borderRadius: cs.borderRadius,
      opacity: cs.opacity,
      shadow: cs.boxShadow,
      clipped: (el.textContent ?? '').length > 0 && el.scrollWidth > el.clientWidth + 1,
    };
  });
}

/** Interactive elements smaller than the 44px touch minimum. */
export async function smallTapTargets(page: Page, min = 44): Promise<Array<{ label: string; rect: Rect }>> {
  return page.evaluate((minSize) => {
    const root = document.getElementById('root') ?? document.body;
    const out: Array<{ label: string; rect: Rect }> = [];
    const candidates = root.querySelectorAll<HTMLElement>(
      'button, a, [role="button"], [role="link"], [role="tab"], [tabindex="0"]',
    );
    for (const el of Array.from(candidates)) {
      if (el.closest('.__expo_fast_refresh, #expo-dev-overlay')) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if (box.height >= minSize && box.width >= minSize) continue;
      out.push({
        label: ((el.getAttribute('aria-label') ?? el.textContent) ?? '').trim().slice(0, 60),
        rect: {
          x: Math.round(box.x * 100) / 100,
          y: Math.round(box.y * 100) / 100,
          w: Math.round(box.width * 100) / 100,
          h: Math.round(box.height * 100) / 100,
        },
      });
    }
    return out;
  }, min);
}

export function ensureArtifacts(): void {
  mkdirSync(ARTIFACTS, { recursive: true });
}

export async function saveShot(page: Page, name: string): Promise<string> {
  ensureArtifacts();
  const file = join(ARTIFACTS, `${name}.png`);
  await page.screenshot({ path: file });
  return file;
}

export function saveManifest(name: string, data: unknown): string {
  ensureArtifacts();
  const file = join(ARTIFACTS, `${name}.json`);
  writeFileSync(file, JSON.stringify(data, null, 2));
  return file;
}

/** Taps the first element with the exact label. */
export async function tap(page: Page, label: string): Promise<void> {
  await page.getByText(label, { exact: true }).first().click();
  await page.waitForTimeout(400);
}

/** Locator for an input by its visible placeholder. */
export function field(page: Page, placeholder: string): Locator {
  return page.getByPlaceholder(placeholder).first();
}
