# Measurement policy

Figma describes how a screen should **look on one canvas**. A phone decides how it
must **work on many**. Where they disagree, the phone wins and the deviation is
written down here — never silently.

## Rule 1 — Figma is composition, not constants

Copy from Figma: type sizes and weights, ink colours, radii, spacing between
sibling elements, copy, icon sizes.

Derive from the device: anything that depends on the screen edge.

| Never hardcode | Derive as |
| --- | --- |
| `width: 343` | `min(viewport - 2 × gutter, 480)` |
| `paddingTop: 156` | hero table by device height (see below) |
| `logo: 200` | shrinks with the hero |
| `width: 249` on body copy | `flex: 1` inside the row |
| `lineHeight: 29` | omit it, so Dynamic Type cannot clip |

The 375pt frame is one device. A value that only holds at 375 is a bug on every
other phone.

## Rule 2 — Non-negotiables (checked by `e2e/support/lint.ts`)

1. **Touch targets ≥ 44 pt** (Apple) — use 48 on Android.
2. **Text contrast ≥ 4.5:1**, or ≥ 3:1 for ≥ 24 pt / ≥ 18.66 pt bold.
3. **No clipped text**, no horizontal scroll, at 320 → 768 wide.
4. **Safe areas**: content clears the notch and the home indicator.
5. **Type stays on the token scale**: 10 / 12 / 14 / 16 / 18 / 24 / 32.
6. **Spacing on a 4 pt grid**; gutters 16 (phone) / 24 (tablet).

Anything else is a judgement call, and judgement calls get a rationale.

## Rule 3 — Fit the primary objective, not the frame

The objective of the user-type screen is *pick a role and continue*. So:

- All three roles must be visible without scrolling on the smallest supported
  phone. That is why the hero shrinks below 760 pt of height instead of keeping
  Figma's 156/200/48 rhythm.
- The brand mark is decorative. It is a `View`, not a 200×200 button that screen
  readers announce and taps do nothing on.
- Copy reflows. Figma fixes body text at 249 px; at 430 pt wide that wastes the
  extra space and forces a third line.

## Decision log — User type (`6136:204`)

| Element | Figma | Implemented | Why |
| --- | --- | --- | --- |
| Content column | 343 fixed | `min(w − 2·gutter, 480)`, centred | 343 is correct only at 375; wider phones get dead margins, tablets get unusably long lines |
| Gutter | 16 | 16 phone / 24 tablet, centred above 480 | 16 is the Material/HIG phone norm; tablets need more air |
| Hero top space | 156 | 156 / 120 / 96 by height | On 568–667 pt phones 156 pushes the third role off-screen |
| Logo | 200 | 200 / 160 / 120 by height | Same reason; the logo is not the task |
| Card border | `rgba(0,0,0,0.2)` | `rgba(0,0,0,0.32)` | 0.2 renders ≈ #CCC (1.6:1), below the 3:1 needed to identify a control boundary |
| Secondary text | `rgba(0,0,0,0.8)` | unchanged | ≈ #333 (12.6:1) — passes; the stale HTML inventory's `#666` would have been worse |
| Body text width | 249 fixed | fluid | Lets wide phones use the row; SE still wraps to three lines |
| Line heights | 29 / 19 / 17 / 15 | omitted | RN scales `fontSize` but not `lineHeight`; fixed values clip at large Dynamic Type. Costs ~1 px of card height |
| Brand mark | — | decorative `View` | Avoids a no-op 200 pt button in the accessibility tree |

### Known deviations

- Card height is 89 px on the 375 frame instead of 88, because text now sizes
  itself. Accepted: it buys Dynamic Type support.
- iPad content sits at the top rather than vertically centred. Accepted for now;
  it is a phone app that happens to run on tablet.

## Figma-side issues found

- `Rider` and `Partner` both use the placeholder description
  "For Individuals, friends, and anyone who…". The app already carries distinct,
  correct copy — keep the app's.
- The frame includes `Status Bar` and `Nav` overlay instances; they are device
  chrome, not layout. The app reproduces them via the OS and safe-area insets.

## Verify

```sh
npm run e2e -w merchant-app
```

Every screen test writes a node manifest, a screenshot and a lint report to
`apps/merchant-app/e2e/.artifacts/`. The device matrix runs 320, 375, 390, 430
and 768 wide. A green run means the rules above hold; the report is what to read
before touching a screen.
