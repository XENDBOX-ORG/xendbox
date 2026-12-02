/**
 * Design truth for assertions.
 *
 * Source: the "Design tokens observed in the section" table in
 * `screen-inventory.html` (derived from Figma node 6362:2549) and the values
 * already encoded in `src/shared/theme`. When the Figma Dev Mode MCP server is
 * connected, values here should be reconciled against
 * `get_variable_defs` / `get_design_context` per node.
 */
export const design = {
  frame: { width: 375, height: 812 },
  gutter: 16,
  contentWidth: 343,

  colors: {
    brand: '#ff6a00',
    brandTint: '#fff3eb',
    ink: '#000000',
    surface: '#ffffff',
    success: '#2fc053',
    danger: '#f14141',
    warning: '#ffcc00',
    muted: '#666666',
    accent: '#7c3aed',
    mapInk: '#292556',
  },

  /** name -> { size, weight, family } */
  type: {
    display: { size: 32, weight: 700 },
    heading: { size: 24, weight: 600 },
    section: { size: 18, weight: 600 },
    body: { size: 16, weight: 500 },
    label: { size: 14, weight: 400 },
    caption: { size: 12, weight: 400 },
    nav: { size: 10, weight: 400 },
  },

  radius: { input: 8, card: 16, sheet: 16 },
  ctaHeight: 47,
  inputMinHeight: 49,
  shadow: '4px 4px 0px',
  minTapTarget: 44,
} as const;

/** Colours as the browser reports them, so assertions can compare directly. */
export const cssColors = {
  brand: 'rgb(255, 106, 0)',
  brandTint: 'rgb(255, 243, 235)',
  ink: 'rgb(0, 0, 0)',
  surface: 'rgb(255, 255, 255)',
  success: 'rgb(47, 192, 83)',
  danger: 'rgb(241, 65, 65)',
  warning: 'rgb(255, 204, 0)',
  muted: 'rgb(102, 102, 102)',
  accent: 'rgb(124, 58, 237)',
} as const;
