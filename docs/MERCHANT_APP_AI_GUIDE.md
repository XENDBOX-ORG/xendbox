# Merchant App AI Collaboration Guide

This document is for an external AI (e.g., GPT-4) generating code that must fit the **Xendbox merchant app** in this repository. It is grounded in the current codebase, not aspirational architecture.

## Scope

- **App**: `apps/merchant-app` only.
- **Product reality**: this is the single unified mobile app, currently named `merchant-app` because it keeps the existing merchant EAS project/bundle identity. It is organized around **one account = one role**.
- **Platforms**: Expo React Native app targeting iOS, Android, and web. Expo SDK is **v56** (`expo ~56.0.11`, React `19.2.3`, React Native `0.85.3`).
- **Before writing Expo code**, read the exact Expo v56 docs: https://docs.expo.dev/versions/v56.0.0/

## Quick Commands

Run from repo root unless noted.

```sh
# Install workspace deps
npm install

# Merchant app
npm run start -w merchant-app          # expo start
npm run web -w merchant-app            # expo web
npm run android -w merchant-app
npm run ios -w merchant-app
npm run storybook -w merchant-app      # Storybook on :6006
npm run e2e -w merchant-app            # Playwright against Expo web
npm run e2e:headed -w merchant-app
```

TypeScript: `apps/merchant-app/tsconfig.json` extends `expo/tsconfig.base` with `strict: true`.

## Directory Structure

```text
apps/merchant-app/
  App.tsx                         # Native/web splash handoff; registers AppRoot
  index.ts                        # registerRootComponent
  app.json                        # Expo config; name Xendbox, slug merchant-app
  eas.json                        # EAS build/submit channels
  package.json
  tsconfig.json
  AGENTS.md                       # "Read Expo v56 docs before writing code"
  CLAUDE.md                       # @AGENTS.md
  .env.example                    # EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=
  assets/                         # fonts, icons, splash/logo, drone.jpg
  docs/
    measurement-policy.md         # Figma-to-device rules and lint policy
  e2e/                            # Playwright tests against Expo web
    support/                      # screen/design/flows/lint helpers
  .storybook/                     # react-native-web-vite Storybook
  src/
    bootstrap/
      AppRoot.tsx                 # Splash -> SafeAreaProvider + SessionProvider + RootNavigator
    auth/
      SessionProvider.tsx         # Preview session context; signIn/signInAs/signOut
      types.ts                    # SessionUser, Session
    features/
      auth/                       # UserType, AccountCreation, Login, ValidateOtp, RolePreview
      home/                       # ConsumerHome, MerchantHome, RoleHome
      orders/                     # CreateOrder flow, sheets, map backdrops, stores
      payment/                    # OrderSummary
      placeholder/                # SectionPlaceholderScreen
      splash/                     # SplashScreen
    navigation/
      RootNavigator.tsx           # Auth stack vs App stack based on session
      RoleNavigator.tsx           # Role-aware stack; registers real + section placeholder screens
      types.ts                    # RootStackParamList, RoleStackParamList
    roles/
      types.ts                    # Entity, AccountRole, Permission, SectionDefinition
      config.ts                   # ROLE_GROUPS, ROLE_DEFINITIONS, SECTIONS/entity labels
      permissions.ts              # getRoleDefinition, hasPermission, getSectionsForRole
      RoleGate.tsx                # Runtime permission/role guard
      index.ts
    shared/
      components/
        Button/
        FormHeader/
        Icons/
        RoleBadge/
        Screen/
        Sheet/
        Stepper/
      theme/
        fonts.ts                  # FONT_MAP for expo-font
        index.ts                  # colors, spacing, radius, layout, shadow, fonts, fontSize, lineHeight
```

## App Bootstrap and Navigation

### Entry

- `App.tsx` handles native splash hide and renders `AppRoot`.
- `AppRoot.tsx` shows `SplashScreen` until finished, then mounts:
  - `SafeAreaProvider`
  - `SessionProvider`
  - `StatusBar style="dark"`
  - `RootNavigator`

### Root navigation

`src/navigation/RootNavigator.tsx` switches on session:

- **No session**: auth stack (`UserType`, `CreateAccount`, `ValidateOtp`, `Login`, `Preview`).
- **Session exists**: app stack with `App -> RoleNavigator`.

Navigation theme uses shared colors/fonts. Header is usually hidden; screens use `FormHeader` or custom headers.

### Role navigation

`src/navigation/RoleNavigator.tsx`:

- Reads role from `useSession()`.
- Picks home screen by role (`MerchantHomeScreen` for `MERCHANT_OWNER`, else `ConsumerHomeScreen` currently).
- Registers order flow screens explicitly.
- Registers section screens from `getSectionsForRole(activeRole)` as `SectionPlaceholderScreen` unless a real screen is added.

When adding a real screen:

1. Add/confirm `SectionDefinition` in `src/roles/config.ts`.
2. Grant permission to roles that should access it.
3. Add screen under `src/features/<domain>/`.
4. Register in `RoleNavigator.tsx`.
5. Use `RoleGate` for nested role-specific actions.

## Roles and Permissions

Defined in `src/roles/types.ts` and `src/roles/config.ts`.

### Entities

`MERCHANT`, `RIDER`, `CONSUMER`, `LOGISTICS`, `PICKUP_STATION`, `ADMIN`.

### Account roles

Merchant: `MERCHANT_OWNER`, `MERCHANT_MANAGER`, `MERCHANT_OPERATIONS`, `MERCHANT_FINANCE`, `MERCHANT_STAFF`.
Rider: `RIDER_INDEPENDENT`, `RIDER_COMPANY`.
Consumer: `CONSUMER`.
Logistics: `LOGISTICS_OWNER`, `LOGISTICS_DISPATCHER`, `LOGISTICS_FINANCE`, `LOGISTICS_STAFF`.
Pickup station: `STATION_OWNER`, `STATION_OPERATOR`, `STATION_STAFF`.
Admin: `ADMIN`.

### Permission model

Permissions are string literals like `merchant.orders.create`, `consumer.wallet.view`. Use:

```ts
import { hasPermission, getSectionsForRole } from "../roles/permissions";
import { RoleGate } from "../roles/RoleGate";

hasPermission(role, "merchant.orders.view");

<RoleGate permission="merchant.wallet.view" fallback={null}>
  <Wallet />
</RoleGate>
```

Do not hardcode role checks when a permission exists.

## Session/Auth State

`src/auth/SessionProvider.tsx` is **preview-only** until backend auth is connected.

```ts
const { session, role, signIn, signInAs, signOut } = useSession();
```

- `signInAs(role)` creates a fake preview user.
- `AccountCreationScreen` currently validates locally and calls preview sign-in flow through navigation callbacks.
- `ValidateOtpScreen` currently submits OTP and parent decides sign-in.
- `RolePreviewScreen` is internal QA; long-press logo on `UserTypeScreen`.

When integrating real auth, preserve the session shape (`role`, `user`) or update all consumers deliberately.

## Shared Theme / Design Tokens

Source: `src/shared/theme/index.ts`.

```ts
colors.brand      // #FF6A00
colors.background // #FFFFFF
colors.text       // #000000
colors.textMuted  // #666666
colors.border     // #000000
colors.success    // #2FC053
colors.danger     // #F14141

spacing = { xs:4, sm:8, md:12, lg:16, xl:24, xxl:32, gutter:16 }
radius  = { sm:8, md:12, lg:16, pill:999 }
layout  = { screenWidth:375, contentWidth:343, ctaHeight:47, inputMinHeight:49 }
shadow.hard = { width:4, height:4, color:'#000000' }

fonts = { regular, medium, semibold, bold } // Inter
fontSize = { xs:10, sm:12, base:14, lg:16, xl:18, section:18, heading:24, display:32 }
lineHeight = { xs:12, sm:14, base:17, lg:19, xl:22, section:22, heading:29, display:39 }
```

Guidelines:

- Prefer theme tokens over raw values.
- Existing screens sometimes define local `DESIGN` constants for Figma-specific muted/border shades; follow local pattern when editing that screen.
- Do not blindly hardcode Figma `343` widths or large top paddings; follow measurement policy.

## Common Shared Components

### `Screen`

`src/shared/components/Screen/Screen.tsx`

```tsx
<Screen edges={["top", "left", "right", "bottom"]} style={styles.screen}>
  {children}
</Screen>
```

Wraps `SafeAreaView`, defaults edges to top/left/right, sets white background.

### `Button`

`src/shared/components/Button/Button.tsx`

```tsx
<Button
  label="Continue"
  onPress={handleContinue}
  variant="primary" // primary | secondary | text | outline
  disabled={false}
  loading={false}
  fullWidth
  icon={<Icon />}
  testID="submit"
/>
```

Has 44pt-ish touch handling through height/hitSlop, accessibilityRole/button, loading state, and hard shadow.

### `FormHeader`

`src/shared/components/FormHeader/FormHeader.tsx`

```tsx
<FormHeader
  title="Create order"
  onBack={onBack}
  backTestID="create-order-back"
  onMenu={() => setMenuVisible(true)}
  menuTestID="create-order-menu"
/>
```

Use for flow screens with back chevron and optional kebab menu. It has careful layout math for Figma alignment.

### `Stepper`

`src/shared/components/Stepper/Stepper.tsx`

```tsx
<Stepper currentStep={1} steps={ORDER_STEPS} testID="create-order-stepper" />
```

`ORDER_STEPS` is in `src/features/orders/orderSteps.ts`: `['Order details', 'Pickup & dropoff', 'Price & pay']`.

### `Sheet`

`src/shared/components/Sheet/Sheet.tsx`

Bottom sheet with drag handle, close button, scroll content, backdrop dismiss, and optional `backdropTouchThrough` for map sheets.

Key props:

- `dismissable` (default `true`): swipe-down to dismiss.
- `backdropTouchThrough` (default `false`): when true, no backdrop overlay is rendered and touches pass through outside the panel (useful when a map is behind the sheet).
- `maxHeightRatio` (default `0.85`): max panel height as a fraction of screen height.

```tsx
<Sheet visible={open} onClose={() => setOpen(false)} title="Select">
  ...
</Sheet>
```

For pickup/drop-off location sheets that sit over a map (see `AddressPickerSheet`, `StationPickerSheet`), use `backdropTouchThrough`, `dismissable={false}`, and a lower `maxHeightRatio` (e.g. `0.45`) so the map stays usable and map interactions do not dismiss the sheet; users close it via the explicit close control.

### Icons

Use existing SVG icon components in `src/shared/components/Icons/` before adding new ones: `CheckboxIcon`, `ChevronDownIcon`, `EyeIcon`, `EyeOffIcon`, `GoogleIcon`, `KebabIcon`, `NigeriaFlagIcon`, `PartnerIcon`, `ProfileIcon`.

## Feature Patterns

### Auth screens

- `UserTypeScreen`: first post-splash screen; category cards expand to role options.
- `AccountCreationScreen`: local form validation, `testID`s like `account-creation-name/email/phone/password/terms/submit`.
- `ValidateOtpScreen`: 6-digit OTP input.
- `LoginScreen`: email/password login, currently preview sign-in via parent callback.

### Home screens

- `MerchantHomeScreen` and `ConsumerHomeScreen` are role-specific visual home screens.
- `RoleHomeScreen` is generic section launcher based on permissions; useful fallback/reference.

### Order flow

Current stack route names in `RoleStackParamList`:

- `CreateOrder`
- `PickupDetails` with param `{ mode?: 'home' | 'station' }`
- `PriceBid`
- `SearchingForRider`
- `RiderOffers` with param `{ offers?: RiderOffer[] }`
- `OrderSummary`
- `OrderSuccess`

**Rider-offers flow:** price bidding → `SearchingForRiderScreen` (Mapbox screen + moving bike while searching) → backend returns non-empty `RiderOffer[]` → `RiderOffersScreen` → accept → `OrderSummary`. `RoleNavigator` wires `SearchingForRiderScreen.onRidersFound` to `navigation.navigate('RiderOffers', { offers })`, and `RiderOffersScreen` reads `route.params.offers`. `RiderOffersScreen.onAccept` navigates to `OrderSummary`. No transition to offers happens on an arbitrary timer; if no riders are found the searching screen stays open. On search timeout it shows retry/cancel rather than sending the user to an empty offers screen.

`apps/merchant-app/src/features/orders/riderSearch.ts` exports `subscribeToRiderOffers`. **For now it emits `STATIC_RIDER_OFFERS` once on a microtask** (not an arbitrary timer) so the flow is populated with static demo offers. Replace it with the real rider-search API or a Socket.IO subscription; call the listener only with `offers.length > 0`. No socket event names are invented.

`CreateOrderScreen` currently uses local state and navigates to `PickupDetails`; no real API call yet. It uses `FormHeader`, `Stepper`, `Screen`, and themed inputs.

Order components/data:

- `components/AddressPickerSheet.tsx`
- `components/DeliveryOptionsSheet.tsx`
- `components/FrequentCustomersSheet.tsx`
- `components/LocationMapBackdrop(.web).tsx`, `StaticMapBackdrop.tsx`
- `components/mapboxConfig.ts`, `mapboxHtml.ts`
- `SearchingForRiderScreen.tsx` - native interactive `@rnmapbox/maps` map with route, markers, and an animated rider.
- `components/routeGeometry.ts`, `components/useRouteGeometry.ts`, `components/useRiderMovement.ts` - Mapbox Directions geometry and rider movement (demo + live tracking + smoothing).
- `data/frequentCustomersStore.ts` - Zustand persist store; web uses localStorage, native falls back to memory until native storage is added.

`@rnmapbox/maps` declares `mapbox-gl@^2.9.0` as an optional peer, but its web `MapView` calls the Mapbox GL v3 `getScaleFactor` API. The root `package.json` `overrides` pins `mapbox-gl` to v3 so installs, `npm ls`, and web bundles stay consistent.

### Rider movement & live tracking

- **Route geometry:** `routeCoordinates` wins; otherwise `useRouteGeometry` calls the Mapbox Directions API (`driving` profile) with the pickup/drop-off coordinates, falling back to a straight line if the request fails or `EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN` is empty. The illustrative fallback route was removed.
- **Demo animation:** loops along the route by default (`animateRider`, default `true`). Set `animateRider={false}` to disable.
- **Live tracking:** pass `riderLocation={{ coordinate: [lng, lat], bearing? }}` (e.g. from a Socket.IO subscription). Supplying it pauses the demo and smoothly interpolates between successive GPS updates; `bearing` is used for heading when provided, otherwise it is derived from movement. Use `animateRider={false}` to disable demo mode entirely.
- There is no Socket.IO server/client contract in this repo; `riderLocation` is the integration seam. Wire a socket subscription to update this prop; no event names are invented.

## State Management

Installed libraries exist, but usage is light:

- **Zustand**: used in `frequentCustomersStore.ts`.
- **React context**: used for session (`SessionProvider`).
- **@tanstack/react-query, axios, react-hook-form, zod, socket.io-client** are installed but not meaningfully wired in app source yet. Do not assume API/query infrastructure exists.

When adding data fetching, propose/implement a small, consistent pattern (e.g., API client + React Query hooks) rather than ad hoc fetches in many screens.

## Environment Variables

Only merchant-app-specific env currently documented:

```env
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=
```

Use `.env.local` for local secrets; never commit secrets. Access via `process.env.EXPO_PUBLIC_*` / Expo public env conventions.

## Styling Conventions

- Use `StyleSheet.create`.
- Prefer flex layout, `gap`/spacing tokens, and derived widths.
- Keep accessibility in mind: `accessibilityRole`, `accessibilityLabel`, `accessibilityState`, touch target >= 44pt.
- Use `Pressable` for custom touchables; `TouchableOpacity` is used in some shared components.
- Text should use Inter font tokens from theme.
- Avoid fixed line heights that fight Dynamic Type unless matching an existing Figma-locked pattern carefully; see measurement policy.

## Measurement / Figma Policy

Read `apps/merchant-app/docs/measurement-policy.md` before pixel-pushing.

Key rules:

- Figma is composition, not constants.
- Derive edge-dependent layout from viewport/safe area.
- Do not hardcode `width: 343` blindly; use gutters/max content width.
- Keep touch targets >= 44pt, text contrast compliant, no horizontal overflow, no clipped text.
- E2E lint checks these rules for web.

## Testing

### Storybook

Stories live next to components as `*.stories.tsx`, using `@storybook/react` with `react-native-web-vite`.

Example pattern:

```ts
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";

const meta = { title: "Components/Button", component: Button } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Primary: Story = { args: { label: "Continue" } };
```

### Playwright E2E

- Runs Expo web at `http://localhost:8081` by default.
- Viewport fixed to Figma-like `375x812`, DPR 2.
- Helpers in `e2e/support/`: `openApp`, `snapshot`, `signInAsConsumer`, `openCreateOrder`, `openPickupDetails`, `lint`, design tokens.
- Artifacts written to `apps/merchant-app/e2e/.artifacts/`.
- Prefer `testID`s for stable selectors.

## Code Generation Checklist for GPT-4

When generating code for this app, ensure:

1. **Correct path**: files belong under `apps/merchant-app/src/...` unless explicitly config.
2. **Expo v56 compatible** APIs/components.
3. **TypeScript strict**: no implicit any; type props and navigation params.
4. **Navigation typed**: update `RootStackParamList`/`RoleStackParamList` when adding routes.
5. **Role-aware**: use permissions/RoleGate; register section screens appropriately.
6. **Theme-aware**: use `colors`, `fonts`, `spacing`, `radius`, `layout`.
7. **Accessible**: labels, roles, states, 44pt targets, keyboard behavior for forms.
8. **Testable**: add useful `testID`s; update/add Storybook/E2E when relevant.
9. **No secrets**: never hardcode keys/tokens.
10. **Small diffs**: follow existing local patterns; don't rewrite unrelated files.

## Known Gaps / Reality Checks

- Many screens are mockups/placeholders; auth, orders, payments, tracking are not fully wired to backend.
- `RolePreviewScreen` and `signInAs` are preview-only and should be removed/replaced when real auth lands.
- `@tanstack/react-query`, `axios`, `socket.io-client`, `react-hook-form`, `zod` are installed but mostly unused in source.
- Location pickers (`LocationMapBackdrop`) use Mapbox Static Images on native and an interactive Mapbox GL iframe on web. `SearchingForRiderScreen` uses the native `@rnmapbox/maps` `MapView`; its web renderer shows the base map and route, but `PointAnnotation` markers are not supported by the library on web yet. WebView-based native interactive maps are intentionally avoided for the picker sheets.
- `frequentCustomersStore` persists to memory on native until AsyncStorage/dev client setup is added.
- There is a secondary `RoleHomeScreen` and role-specific home screens; `RoleNavigator` currently picks Merchant/Consumer homes explicitly.
