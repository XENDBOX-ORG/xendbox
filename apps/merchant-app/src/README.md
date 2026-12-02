# Unified Xendbox app structure

`apps/merchant-app` is the single mobile app. It keeps the existing merchant EAS
project and bundle identifiers, but it is now organised around **one account = one
role** and role-guarded navigation.

## Layout

```
src/
  bootstrap/    App root, splash hand-off, providers
  auth/         Session state (currently a preview-only sign-in)
  features/     Role screens (auth, home, splash, placeholders)
  navigation/   Root navigator and role-aware stack
  roles/        Role definitions, permissions, sections, RoleGate
  shared/       Reusable components, icons, fonts, and theme
```

## Roles

All supported roles live in `src/roles/types.ts` and `src/roles/config.ts`.
Each role declares its entity and permissions. The navigation stack is built from
the sections whose permission is granted to the current role, so a role cannot
reach a page it does not have access to through normal navigation.

`RoleGate` is available for screens or actions that need an extra runtime check:

```tsx
<RoleGate permission="merchant.wallet.view">
  <WalletScreen />
</RoleGate>
```

## Adding a design later

When a design is supplied:

1. Add the page as a `SectionDefinition` in `src/roles/config.ts` if it does not
   exist yet.
2. Grant the section's permission to the roles that should see it.
3. Add the real screen under `src/features/` and register it in
   `src/navigation/RoleNavigator.tsx`.
4. Use `RoleGate` for any nested action or screen that is role-specific.

## Authentication

`src/features/auth/UserTypeScreen.tsx` is the first screen after the splash. It
is the Figma “Who are you?” user-type screen and expands each group into the
roles that can start an account from the app. Individual and Merchant selections
open `AccountCreationScreen` with the matching Figma layout. The other roles
currently call `signInAs(role)` so their workspace can be previewed without a
backend session.

`AccountCreationScreen` validates the submitted details locally and then uses
the same preview sign-in as the remaining roles. Replace that call with the real
sign-up request and backend session response when authentication is connected.

The all-role preview picker is still available for internal QA by long-pressing
the Xendbox logo on the user-type screen. It is not part of the production
onboarding flow and should be removed once authentication is connected.

## Location map

The address and station drawers share an interactive Mapbox GL map on web. Add a
public token to `apps/merchant-app/.env.local`:

```
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.…
```

Use `.env.example` as the template. When the token is missing, the drawer falls
back to the lightweight static map. Without a WebView dependency, the native app
uses the Mapbox Static Images API for real map tiles: tap or drag the address map
to move the pin, and the selected point is reverse-geocoded into a readable
address. The station map keeps its markers visible above the sheet and station
selection happens from the list. The web build uses the fully interactive GL map,
where the map can be panned and the pin dragged.

## Frequent customers

`src/features/orders/data/frequentCustomersStore.ts` holds the shared customer
list used by both consumer and merchant accounts. On web it persists to
`localStorage`; on native it currently keeps customers for the lifetime of the
app until native storage is added to a rebuilt development client.
