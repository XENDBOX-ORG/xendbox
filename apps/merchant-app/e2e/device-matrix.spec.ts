import { expect, test } from '@playwright/test';

import { design } from './support/design';
import { devices, layoutFor } from './support/devices';
import { designLint } from './support/lint';
import { openApp, saveManifest, saveShot, smallTapTargets, snapshot } from './support/screen';

/**
 * The design frame is one device, not every device. These assertions encode the
 * rules that must hold on all of them: content stays inside a centred column,
 * nothing clips or overflows, and every control is thumb-sized.
 */
for (const device of devices) {
  test.describe(`User type @ ${device.name} (${device.width}x${device.height})`, () => {
    test.use({ viewport: { width: device.width, height: device.height } });

    test('fits the device and keeps the content column', async ({ page }) => {
      await openApp(page, { awaitText: 'Who are you?' });
      const snap = await snapshot(page);
      const { columnWidth, columnLeft, gutter } = layoutFor(device);

      saveManifest(`matrix-${device.name}`, snap);
      await saveShot(page, `matrix-${device.name}`);

      // Full-bleed screen is the viewport; content surfaces are the column.
      const column = snap.nodes.filter(
        (n) =>
          n.rect.w > Math.min(240, columnWidth - 40) &&
          n.rect.w < snap.viewport.w &&
          (n.background !== 'rgba(0, 0, 0, 0)' || parseFloat(n.borderWidth) > 0),
      );
      expect(column.length, 'no card surfaces found').toBeGreaterThan(0);

      for (const card of column) {
        expect(card.rect.w, `card width at ${device.name}`).toBe(columnWidth);
        expect(card.rect.x, `card left at ${device.name}`).toBe(columnLeft);
      }

      // Text must live inside the column, not merely inside the viewport.
      const escaping = snap.nodes
        .filter((n) => n.text)
        .filter((n) => n.rect.x < columnLeft - 1 || n.rect.x + n.rect.w > columnLeft + columnWidth + 1)
        .map((n) => `"${n.text.slice(0, 36)}" x=${n.rect.x} w=${n.rect.w}`);

      expect(escaping, 'text escapes the content column').toEqual([]);
      expect(snap.horizontalOverflow, 'horizontal scroll').toBe(false);
      expect(gutter).toBeLessThanOrEqual(columnLeft + 1);

      const violations = designLint(snap, design.minTapTarget);
      expect(violations.filter((v) => v.kind === 'clipped')).toEqual([]);
    });

    test('every choice is reachable without horizontal scrolling', async ({ page }) => {
      await openApp(page, { awaitText: 'Who are you?' });
      for (const label of ['Individual/Merchant', 'Rider', 'Partner']) {
        await page.getByText(label, { exact: true }).first().scrollIntoViewIfNeeded();
        await expect(page.getByText(label, { exact: true }).first()).toBeInViewport();
      }
      const small = await smallTapTargets(page, design.minTapTarget);
      expect(small).toEqual([]);
    });
  });
}
