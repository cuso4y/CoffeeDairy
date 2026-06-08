# CoffeeDairy v1.0 UI Match v0.1 Design

Date: 2026-06-08

## Goal

Bring the `v1.0` app closer to the `v0.1` visual and interaction style while preserving the mature `v1.0` architecture, data layer, navigation contracts, persistence behavior, deletion rules, and image-reference rules.

The first implementation round should make `v1.0` feel like `v0.1` at the app-shell and shared-component level. Page-by-page layout migration should happen in later scoped rounds.

## Source UI Reference

Use `v0.1/src/prototype` as the visual reference:

- `theme.ts` for the warm off-white palette, red accent, coffee brown, soft cards, shadows, spacing, and type scale.
- `components.tsx` for `AppShell`, floating bottom navigation, center add button, `FloatingAddMenu`, `TopTabs`, `PageHeader`, cards, image tiles, and delete button styling.
- `CoffeeAppPrototype.tsx` for page-level layout direction, especially Cafe timeline, shop grid, detail sections, calendar, gallery, and edit forms.

Use `v1.0` as the product and engineering source of truth:

- Keep `React Navigation` routes and params.
- Keep `CoffeeStore`, selectors, repository, schema, image services, and recently fixed deletion/history rules.
- Keep `v1.0` screens split by feature and avoid restoring the `v0.1` single-file prototype structure.

## Recommended Approach

Use a two-layer migration.

First migrate the global shell and shared UI language:

- Theme tokens.
- Common components.
- Bottom navigation.
- Compose modal.
- Top/header treatment.
- Card, button, chip, image, form, and empty/loading states.

Then migrate page layouts in separate rounds:

1. Cafe home: timeline and shop grid.
2. Cafe detail/edit pages: checkin, shop, product, selectors, images.
3. Calendar.
4. Gallery.
5. HandMade review and diary pages.

This keeps the app visually moving toward `v0.1` without destabilizing the `v1.0` data and business rules.

## Round 1 Scope

Round 1 is approved to change shared visual surfaces only.

### Theme

Update `v1.0/src/theme/index.ts` to align with `v0.1/src/prototype/theme.ts`:

- Background: warm off-white.
- Card: near-white cream.
- Soft surface: pale beige.
- Primary accent: deep coffee brown.
- Danger/add accent: strong red.
- Text: dark warm brown/black.
- Subtext and border: warm muted browns.
- Radius, spacing, and shadow values should match the softer `v0.1` style.

Keep `v1.0` token names where possible so screen code does not need broad mechanical rewrites.

### Common Components

Update `v1.0/src/components/common/UI.tsx` to behave like the `v0.1` shared UI while keeping `v1.0` component names:

- `Screen` should retain safe-area and scroll behavior.
- On web or wide screens, `Screen` may visually center content with a `v0.1`-like max-width canvas. On native phones it should stay full-width and avoid decorative device borders.
- `Header` should look closer to `PageHeader`: centered title, optional left/right actions, compact height, and subtle spacing.
- `Card`, `Section`, `TextButton`, `IconButton`, `Chip`, `ImageTile`, `EntityRow`, `Field`, `EmptyState`, and `LoadingScreen` should adopt the `v0.1` color, radius, shadow, text size, and spacing language.
- Touch targets should remain at least 44pt where practical.

Round 1 should not add new business behavior to these components.

### Bottom Navigation

Update `v1.0/src/application/RootNavigator.tsx` tab bar to match the `v0.1` floating bottom nav:

- Floating rounded capsule.
- Four normal tabs split around the center add button.
- Center red circular `+` raised above the capsule.
- Active state uses red icon/label.
- Inactive state uses muted subtext.
- Keep React Navigation tabs and the existing `Compose` route.

The goal is visual parity with `v0.1` without replacing React Navigation.

### Compose Modal

Update `v1.0/src/features/compose/screens/ComposeScreen.tsx` to match the `v0.1` floating add menu:

- Semi-transparent backdrop.
- Soft rounded panel near the bottom.
- Two action rows/cards: `店铺打卡` and `手作记录`.
- Icons, title, and short subtitle for each option.
- Backdrop closes the modal.
- Selecting an option navigates to the matching edit screen and does not leave an empty modal artifact in the return flow.

### Preserve Existing Product Behavior

Round 1 must preserve:

- `v1.0` navigation routes and route params.
- Current store actions and selectors.
- AsyncStorage repository behavior.
- Image picking and image reference behavior.
- Delete rules, especially preserved historical checkins after shop deletion.
- Empty/loading/error states.

## Out Of Scope For Round 1

Do not fully rewrite page layouts in the first round.

Specifically defer:

- Cafe timeline card structure beyond minor shared-component effects.
- Shop list conversion to the `v0.1` grid.
- Detail page section reordering.
- Edit page selector/modal behavior.
- Calendar visual redesign.
- Gallery relationship/filter UI redesign.
- HandMade detail/list layout redesign.
- Data schema changes.
- New image management behavior.
- Replacing React Navigation with `v0.1` overlay stack.

## Page Migration Plan

After Round 1, each page group should be migrated as a separate fix round with its own audit records and validation.

### Cafe Home

Match `v0.1` top segmented tabs, timeline visual hierarchy, and shop grid. Keep `v1.0` selectors and derived counts.

### Cafe Detail And Edit

Match `v0.1` detail block ordering and edit form feel: shop/product selectors, image areas, delete button style, and card density. Keep `v1.0` validation, snapshot names, deletion rules, and image references.

### Calendar

Match `v0.1` stable square date cells, selected-date treatment, record list style, and month controls. Keep `v1.0` date sorting and invalid-date fallbacks.

### Gallery

Match `v0.1` filter controls, grouped image grid, full image page, and preview feel. Keep `v1.0` gallery image references and navigation targets.

### HandMade

Match `v0.1` category/list/detail density and visual treatment. Keep `v1.0` split screens, validation, and persistence.

## Validation

For each implementation round, run from `v1.0`:

```bash
npm run lint
npm run typecheck
npm run test
npm run check
```

Manual verification should include:

- App opens to a `v0.1`-like shell.
- Bottom nav floats and center add button opens Compose.
- Compose backdrop closes correctly.
- Compose options navigate to checkin/diary edit screens.
- Existing Cafe, HandMade, Calendar, and Gallery screens still render.
- Historical deleted-shop checkin behavior still works.
- No new TypeScript errors.

## Issue Recording

Before implementation, any new mismatch found during the UI audit should be recorded in `docs/known-issues.md`.

After implementation, append a fix record to `docs/improvement-log.md` with:

- Issue.
- Spec reference.
- Root cause.
- Fix.
- Files changed.
- Validation.
- Remaining risks.

## Acceptance Criteria

Round 1 is complete when:

- `v1.0` visually resembles `v0.1` at the theme, shell, navigation, and common-component level.
- The app still uses the `v1.0` architecture and mature data flow.
- Compose and bottom navigation match the `v0.1` interaction feel.
- The implementation passes the standard validation commands.
- Persistent records are updated on disk.

