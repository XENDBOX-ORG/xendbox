import { expect, test } from '@playwright/test';

import { design } from './support/design';
import { designLint, violationsToMarkdown } from './support/lint';
import { openApp, saveManifest, saveShot, smallTapTargets, snapshot } from './support/screen';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ARTIFACTS, ensureArtifacts } from './support/screen';

/**
 * Figma node 6362:2549 — "Who are you?" user-type chooser.
 *
 * This is the first screen after the splash and the only one reachable without
 * a session, so it doubles as the harness smoke test.
 */
test.describe('User type — Who are you?', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page, { awaitText: 'Who are you?' });
  });

  test('renders every category and writes a review manifest', async ({ page }) => {
    const snap = await snapshot(page);

    saveManifest('user-type', snap);
    const shot = await saveShot(page, 'user-type');

    const violations = designLint(snap);
    ensureArtifacts();
    writeFileSync(
      join(ARTIFACTS, 'user-type.md'),
      violationsToMarkdown('User type — Who are you?', snap, violations),
    );

    console.log(`\n  screenshot: ${shot}`);
    console.log(`  text nodes: ${snap.nodes.filter((n) => n.text).length}, total nodes: ${snap.nodes.length}`);
    console.log(`  design violations: ${violations.length}`);
    for (const v of violations.slice(0, 12)) {
      console.log(`    - ${v.kind}: ${v.node} → ${v.actual} (expected ${v.expected})`);
    }

    expect(snap.text).toContain('Who are you?');
    for (const label of ['Individual/Merchant', 'Rider', 'Partner']) {
      expect(snap.text, `missing "${label}"`).toContain(label);
    }
  });

  test('respects the 16px gutter at the design frame width', async ({ page }) => {
    const snap = await snapshot(page);
    const left = design.gutter - 1;
    const right = snap.viewport.w - design.gutter + 1;

    const bleeding = snap.nodes
      .filter((n) => n.text)
      .filter((n) => n.rect.x < left || n.rect.x + n.rect.w > right)
      .map((n) => `${n.text.slice(0, 40)} @ x=${n.rect.x} w=${n.rect.w}`);

    expect(bleeding, 'text outside the 16px gutter').toEqual([]);
    expect(snap.horizontalOverflow, 'screen scrolls horizontally').toBe(false);
  });

  test('content column is 343px wide and centred in the 375px frame', async ({ page }) => {
    const snap = await snapshot(page);
    const column = snap.nodes.filter(
      (n) =>
        n.rect.w > 300 &&
        n.rect.w < snap.viewport.w && // exclude the full-bleed screen
        (n.background !== 'rgba(0, 0, 0, 0)' || parseFloat(n.borderWidth) > 0),
    );

    expect(column.length, 'no content-width surfaces found').toBeGreaterThan(0);
    for (const node of column) {
      expect(node.rect.w, `surface "${node.text}" width`).toBe(design.contentWidth);
      expect(node.rect.x, `surface "${node.text}" left edge`).toBe(design.gutter);
    }
  });

  test('no text is clipped', async ({ page }) => {
    const snap = await snapshot(page);
    const clipped = snap.nodes.filter((n) => n.clipped).map((n) => n.text.slice(0, 60));
    expect(clipped, 'clipped copy (scrollWidth > clientWidth)').toEqual([]);
  });

  test('interactive elements meet the 44px touch minimum', async ({ page }) => {
    const small = await smallTapTargets(page, design.minTapTarget);
    expect(small, JSON.stringify(small, null, 2)).toEqual([]);
  });
});
