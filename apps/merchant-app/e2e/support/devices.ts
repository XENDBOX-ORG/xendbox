/**
 * Device matrix. Measurements are only meaningful relative to a screen, so the
 * suite checks the smallest and largest phones we support plus the design frame.
 */
export type Device = {
  name: string;
  width: number;
  height: number;
  /** Logical bottom inset (home indicator) in pt. */
  bottomInset: number;
};

export const devices: Device[] = [
  { name: 'se1', width: 320, height: 568, bottomInset: 0 },
  { name: 'design-frame', width: 375, height: 812, bottomInset: 34 },
  { name: 'iphone-14', width: 390, height: 844, bottomInset: 34 },
  { name: 'iphone-15-pro-max', width: 430, height: 932, bottomInset: 34 },
  { name: 'ipad-portrait', width: 768, height: 1024, bottomInset: 20 },
];

/** Derived layout rules — the app, not Figma, decides these. */
export function layoutFor(device: Device) {
  const isTablet = device.width >= 600;
  const gutter = isTablet ? 24 : 16;
  const columnWidth = Math.min(device.width - gutter * 2, 480);
  return {
    gutter,
    columnWidth,
    columnLeft: Math.round((device.width - columnWidth) / 2),
    isTablet,
  };
}
