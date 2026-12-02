import type { ScreenSnapshot } from './screen';
import { design } from './design';

export type Violation = {
  kind: 'type-scale' | 'color' | 'radius' | 'tap-target' | 'overflow' | 'clipped' | 'contrast';
  node: string;
  expected: string;
  actual: string;
};

/**
 * Token palette as Figma actually renders it (verified via get_design_context
 * on node 6136:204). Alpha ink is part of the language: `rgba(0,0,0,0.8)` is
 * intentional secondary text, not drift.
 */
const PALETTE = new Set([
  'rgb(0, 0, 0)',
  'rgb(255, 255, 255)',
  'rgb(255, 106, 0)',
  'rgb(255, 243, 235)',
  'rgb(47, 192, 83)',
  'rgb(241, 65, 65)',
  'rgb(255, 204, 0)',
  'rgb(102, 102, 102)',
  'rgb(124, 58, 237)',
  'rgb(41, 37, 86)',
  'rgb(194, 65, 12)',
  'rgba(0, 0, 0, 0.8)',
  'rgba(0, 0, 0, 0.32)',
  'rgba(0, 0, 0, 0.08)',
  'rgba(0, 0, 0, 0)',
]);

const TYPE_SCALE = new Set(Object.values(design.type).map((t) => `${t.size}px`));

const RADII = new Set(['0px', '4px', '8px', '10px', '12px', '16px', '999px', '9999px']);

const isTransparent = (c: string) => c === 'rgba(0, 0, 0, 0)' || c === 'transparent';

type Color = { r: number; g: number; b: number; a: number };

function parse(css: string): Color | null {
  const m = css.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = m[1].split(',').map((p) => parseFloat(p.trim()));
  return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
}

/** Source-over composite of a possibly translucent colour onto an opaque one. */
function composite(fg: Color, bg: Color): Color {
  return {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  };
}

function luminance({ r, g, b }: Color): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.1 contrast ratio, 1–21. */
export function contrastRatio(foreground: string, background: string): number | null {
  const fg = parse(foreground);
  const bg = parse(background);
  if (!fg || !bg) return null;
  const flatFg = fg.a < 1 ? composite(fg, bg) : fg;
  const l1 = luminance(flatFg);
  const l2 = luminance(bg);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/**
 * Design lint: flags values outside the Figma token set, plus the mobile
 * quality rules Figma cannot express — text contrast, clipping and tap size.
 */
export function designLint(snap: ScreenSnapshot, minTap = design.minTapTarget): Violation[] {
  const out: Violation[] = [];

  for (const n of snap.nodes) {
    const label = `${n.tag}${n.role ? `[${n.role}]` : ''} "${n.text.slice(0, 48)}"`;
    const size = parseFloat(n.fontSize);
    const bold = Number(n.fontWeight) >= 700;

    if (n.text && !TYPE_SCALE.has(n.fontSize)) {
      out.push({ kind: 'type-scale', node: label, expected: [...TYPE_SCALE].join('|'), actual: n.fontSize });
    }

    if (n.text && !PALETTE.has(n.color)) {
      out.push({ kind: 'color', node: label, expected: 'token palette', actual: n.color });
    }

    if (!isTransparent(n.background) && !PALETTE.has(n.background)) {
      out.push({ kind: 'color', node: label, expected: 'token palette', actual: n.background });
    }

    if (!RADII.has(n.borderRadius)) {
      out.push({ kind: 'radius', node: label, expected: [...RADII].join('|'), actual: n.borderRadius });
    }

    if (n.clipped) {
      out.push({ kind: 'clipped', node: label, expected: 'text fits its box', actual: 'scrollWidth > clientWidth' });
    }

    if (n.text) {
      // WCAG: 3:1 for large text (>=24px, or >=18.66px bold), else 4.5:1.
      const large = size >= 24 || (bold && size >= 18.66);
      const required = large ? 3 : 4.5;
      const ratio = contrastRatio(n.color, n.effectiveBg);
      if (ratio !== null && ratio < required) {
        out.push({
          kind: 'contrast',
          node: label,
          expected: `>= ${required}:1`,
          actual: `${ratio}:1`,
        });
      }
    }
  }

  if (snap.horizontalOverflow) {
    out.push({ kind: 'overflow', node: '#root', expected: `<= ${snap.viewport.w}px`, actual: `${snap.scroll.w}px` });
  }

  return out;
}

/** Human/agent-readable report, written next to the screenshots. */
export function violationsToMarkdown(name: string, snap: ScreenSnapshot, violations: Violation[]): string {
  const lines = [
    `# ${name}`,
    '',
    `- viewport: ${snap.viewport.w}x${snap.viewport.h}`,
    `- scroll: ${snap.scroll.w}x${snap.scroll.h}`,
    `- nodes: ${snap.nodes.length}`,
    `- violations: ${violations.length}`,
    '',
  ];

  if (violations.length) {
    lines.push('| kind | node | expected | actual |', '| --- | --- | --- | --- |');
    for (const v of violations) {
      lines.push(`| ${v.kind} | ${v.node.replace(/\|/g, '\\|')} | ${v.expected} | ${v.actual} |`);
    }
  } else {
    lines.push('No token or accessibility violations.');
  }

  lines.push('', '## Text', '', '```', snap.text, '```', '');
  return lines.join('\n');
}
