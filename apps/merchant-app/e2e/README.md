# Verification harness

Playwright drives the Expo **web** build and turns a screen into measurable data:
text, geometry, computed styles, clipping and tap-target sizes. It exists because
a headless agent cannot look at a screenshot — but it can compare numbers.

## Run

```sh
npm run e2e -w merchant-app          # starts Expo web on :8081 if needed
npm run e2e:headed -w merchant-app   # watch it drive the app
npm run e2e:report -w merchant-app   # open the HTML report
npm run e2e:install -w merchant-app  # one-time chromium download
```

## Artifacts (git-ignored)

Each screen test writes to `e2e/.artifacts/`:

- `<screen>.json` — full node manifest: rect, colors, fonts, radii, borders, clipping
- `<screen>.md` — design-lint report plus the screen's extracted text
- `<screen>.png` — screenshot at 375×812, DPR 2 (for a human to review)

## Rules

1. **Measure at 375×812**, the Figma frame. Centred content shifts at other widths.
2. **Pass `awaitText`** to `openApp` — the splash renders first, so an unguarded
   capture can photograph the splash screen.
3. Assert **invariants** (gutter, content width, no clip, no overflow, tap ≥ 44).
   Token drift is reported by `designLint`, not hard-failed, until the Figma node
   is confirmed via MCP.
4. **Native-only** behaviour (shadows, gestures, safe-area insets, native font
   metrics) is not covered here and still needs a device check.

## Files

- `playwright.config.ts` — frame size, device scale, dev-server wiring
- `e2e/support/design.ts` — Figma-derived tokens used by assertions
- `e2e/support/screen.ts` — `openApp`, `snapshot`, `describeText`, `saveShot`
- `e2e/support/lint.ts` — palette/type-scale/radius/clipping linter
- `e2e/user-type.spec.ts` — first screen: "Who are you?" (node 6362:2549)
