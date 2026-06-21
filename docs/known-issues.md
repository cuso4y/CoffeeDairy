# CoffeeMap / CoffeeDairy Known Issues

## Current Audit Scope

- App audited: `v1.0`
- Date: 2026-06-08
- Focus: navigation, local persistence, state management, image import, core create/edit paths.

## Issue List

### CM-001

- Severity: P1
- Status: Fixed
- Description: `normalizeSnapshot` treated empty `images` and `shops` arrays as missing data and restored seed data.
- User Impact: If a user deletes all shops or images, relaunching the app can unexpectedly repopulate sample content and make local state feel unreliable.
- Files: `v1.0/src/data/schema.ts`
- Suggested Fix: Preserve explicit empty arrays and only fall back to seed data when a field is missing.

### CM-002

- Severity: P1
- Status: Fixed
- Description: From `EditCheckin`, tapping "新增商品" navigated to `EditProduct`; saving replaced the stack with `ProductDetail`, losing the in-progress checkin draft.
- User Impact: Users adding a new product during checkin creation lose date/time/note/image selections and must restart the checkin flow.
- Files: `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/coffee/screens/EditProductScreen.tsx`, `v1.0/src/types/navigation.ts`
- Suggested Fix: Pass a compact checkin draft to `EditProduct`, then return to `EditCheckin` with the created product selected.

### CM-003

- Severity: P2
- Status: Fixed
- Description: `pickImageAsset` always saved imported images with `kind: "coffee"` regardless of whether the image came from a shop, product, or checkin flow.
- User Impact: Gallery grouping and future image filtering cannot reliably distinguish shop photos, coffee photos, and process/checkin photos.
- Files: `v1.0/src/services/images/imageService.ts`, `v1.0/src/features/coffee/screens/EditShopScreen.tsx`, `v1.0/src/features/coffee/screens/EditProductScreen.tsx`, `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
- Suggested Fix: Let callers provide the intended `ImageKind`.

### CM-004

- Severity: P2
- Status: Fixed
- Description: Several detail sections map empty arrays without rendering an empty state, including shop products/checkins, checkin products/images, and gallery groups.
- User Impact: Empty sections can look broken or unfinished, especially for first-time users or after deletions.
- Files: `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`, `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`, `v1.0/src/features/gallery/screens/GalleryScreen.tsx`
- Suggested Fix: Use the existing `EmptyState` component for empty sections and empty gallery.

### CM-008

- Severity: P2
- Status: Fixed
- Description: Product detail showed related checkins as static metadata rows instead of navigable records.
- User Impact: Users could see that a product was used in a checkin, but had no direct way to open that checkin from the product page.
- Files: `v1.0/src/features/coffee/screens/ProductDetailScreen.tsx`
- Suggested Fix: Render related checkins with `EntityRow` and navigate to `CheckinDetail`.

### CM-009

- Severity: P1
- Status: Fixed
- Description: Checkin and diary date/time fields accepted arbitrary text.
- User Impact: Invalid dates can break calendar labels, month grouping, and chronological browsing.
- Files: `v1.0/src/utils/date.ts`, `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
- Suggested Fix: Validate `YYYY-MM-DD` and `HH:mm` before saving.

### CM-010

- Severity: P2
- Status: Fixed
- Description: Handmade diary and review image imports used the default `coffee` image kind.
- User Impact: Gallery grouping and future filtering misclassify handmade process and review images.
- Files: `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`, `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`
- Suggested Fix: Pass `process` for diary images and `review` for review images.

### CM-011

- Severity: P1
- Status: Fixed
- Description: Snapshot migration only normalized top-level arrays and did not guard required nested fields.
- User Impact: Older or partially corrupted local data could crash screens that call `.map`, `.join`, or `.toFixed` on missing nested fields.
- Files: `v1.0/src/data/schema.ts`
- Suggested Fix: Normalize each entity field with safe scalar and array defaults during migration.

### CM-012

- Severity: P2
- Status: Fixed
- Description: Image preview listed references as static rows.
- User Impact: Users could see where an image was used but could not jump to the referenced shop, product, checkin, review, or diary.
- Files: `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`
- Suggested Fix: Render references as navigable rows.

### CM-013

- Severity: P2
- Status: Fixed
- Description: Checkin detail built image preview payloads with non-null assertions after filtering image references.
- User Impact: Future changes to filtering or malformed data could turn missing image references into runtime crashes.
- Files: `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`
- Suggested Fix: Use a typed filter and precompute preview images without non-null assertions.

### CM-014

- Severity: P1
- Status: Fixed
- Description: A corrupted AsyncStorage snapshot caused JSON parsing to fail on every app launch.
- User Impact: Users would repeatedly fall back to seed data and the bad local payload would never self-heal.
- Files: `v1.0/src/data/repositories/AsyncStorageCoffeeRepository.ts`
- Suggested Fix: Catch parse failures, clear the corrupted snapshot, and return seed data.

### CM-015

- Severity: P2
- Status: Fixed
- Description: Store persistence errors were kept in context but not surfaced in the UI.
- User Impact: Users could continue editing without knowing local saves were failing.
- Files: `v1.0/src/application/AppProviders.tsx`
- Suggested Fix: Show a lightweight global error banner when `useCoffee().error` is set.

### CM-016

- Severity: P2
- Status: Fixed
- Description: Save errors were never cleared after a later successful save.
- User Impact: A transient storage error could leave the app showing stale failure state.
- Files: `v1.0/src/store/CoffeeStore.tsx`
- Suggested Fix: Clear the error state after successful snapshot saves.

### CM-017

- Severity: P2
- Status: Fixed
- Description: Image picking permission denial or picker failures returned silently.
- User Impact: Users could tap add image and see nothing happen, with no explanation.
- Files: `v1.0/src/services/images/imageService.ts`
- Suggested Fix: Show alerts for denied permissions and picker failures, while keeping cancel silent.

### CM-018

- Severity: P2
- Status: Fixed
- Description: Old or malformed records with invalid dates could render `NaN` labels or confusing gallery groups.
- User Impact: Calendar and gallery browsing could show broken date text after loading legacy data.
- Files: `v1.0/src/utils/date.ts`, `v1.0/src/store/selectors.ts`
- Suggested Fix: Guard date label and grouping paths with `isDateKey`.

### CM-019

- Severity: P2
- Status: Fixed
- Description: Save actions did not consistently trim non-name text fields or dedupe tags.
- User Impact: Users could create visually duplicated locations/tags or records with whitespace-only fields.
- Files: `v1.0/src/store/CoffeeStore.tsx`
- Suggested Fix: Normalize strings and tag arrays in store save actions.

### CM-020

- Severity: P1
- Status: Fixed
- Description: Rapid state changes could trigger overlapping AsyncStorage writes.
- User Impact: A slower older save could overwrite a newer snapshot, causing recent edits to disappear after relaunch.
- Files: `v1.0/src/store/CoffeeStore.tsx`
- Suggested Fix: Serialize snapshot saves through a promise queue.

### CM-021

- Severity: P3
- Status: Fixed
- Description: Global persistence error banner used a fixed top offset and did not account for safe-area insets.
- User Impact: On devices with a notch or tall status bar, the banner could overlap system UI.
- Files: `v1.0/src/application/AppProviders.tsx`
- Suggested Fix: Position the banner with `useSafeAreaInsets`.

### CM-022

- Severity: P3
- Status: Fixed
- Description: Image preview previous/next buttons stayed active at list boundaries.
- User Impact: Users could tap controls that do nothing, making the preview feel unresponsive.
- Files: `v1.0/src/components/common/UI.tsx`, `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`
- Suggested Fix: Add disabled button support and disable boundary controls.

### CM-023

- Severity: P2
- Status: Fixed
- Description: Review ratings normalization could produce an empty ratings array when legacy data had no valid scores.
- User Impact: Review detail could show an empty scoring section with no explanation.
- Files: `v1.0/src/data/schema.ts`
- Suggested Fix: Fall back to a default `推荐度` rating when all legacy ratings are invalid.

### CM-024

- Severity: P3
- Status: Fixed
- Description: Diary detail image section rendered blank when a diary had no images.
- User Impact: Users saw an empty section with no explanation.
- Files: `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`
- Suggested Fix: Show `EmptyState` for diaries without images.

### CM-025

- Severity: P2
- Status: Fixed
- Description: Diary detail checked raw `imageIds.length` instead of actual resolvable images.
- User Impact: A diary with only stale image references could show a blank image section.
- Files: `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`
- Suggested Fix: Resolve images first and render empty state when none are available.

### CM-026

- Severity: P2
- Status: Fixed
- Description: Checkin and diary edit screens rendered image sections from raw image ids and could appear blank when references were stale.
- User Impact: Users editing old records could see an empty image area without knowing whether images were missing or not added.
- Files: `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
- Suggested Fix: Resolve selected images first and show empty states when none are available.

### CM-027

- Severity: P1
- Status: Fixed
- Description: Save actions preserved stale image ids and checkin product ids.
- User Impact: Old broken references could keep reappearing in details, gallery, and edit flows after a record was saved.
- Files: `v1.0/src/store/CoffeeStore.tsx`
- Suggested Fix: Filter image and product references against the current store before saving.

### CM-028

- Severity: P1
- Status: Fixed
- Description: Snapshot migration preserved stale image and product references on load.
- User Impact: Legacy data could keep broken references until every affected record was manually saved.
- Files: `v1.0/src/data/schema.ts`
- Suggested Fix: Prune invalid image references and checkin product references during migration.

### CM-029

- Severity: P1
- Status: Fixed
- Description: Product `shopId` could point to a missing shop after migration or save.
- User Impact: Products could disappear from shop detail lists and keep carrying invalid ownership.
- Files: `v1.0/src/store/CoffeeStore.tsx`, `v1.0/src/data/schema.ts`
- Suggested Fix: Repair invalid product shop ids with the first available shop during save and migration.

### CM-030

- Severity: P2
- Status: Fixed
- Description: Product editor showed an empty shop selector when no shops existed.
- User Impact: Users could enter a product form that cannot be saved without understanding the missing prerequisite.
- Files: `v1.0/src/features/coffee/screens/EditProductScreen.tsx`
- Suggested Fix: Show an explicit empty state instructing users to create a shop first.

### CM-031

- Severity: P2
- Status: Fixed
- Description: Calendar month navigation did not update the selected date.
- User Impact: After switching months, the record list could still show a date from the previous month.
- Files: `v1.0/src/features/calendar/screens/CalendarScreen.tsx`
- Suggested Fix: Reset selected date to the first day of the newly visible month.

### CM-032

- Severity: P3
- Status: Fixed
- Description: Calendar same-day records were not sorted by time.
- User Impact: Users reviewing a day could see records in insertion order rather than a clear recent-to-earlier sequence.
- Files: `v1.0/src/store/selectors.ts`
- Suggested Fix: Sort same-day checkins and diaries by descending time.

### CM-033

- Severity: P3
- Status: Fixed
- Description: Shop detail checkins were sorted by date only.
- User Impact: Multiple checkins on the same day could appear in confusing order.
- Files: `v1.0/src/store/selectors.ts`
- Suggested Fix: Sort shop checkins by combined date and time descending.

### CM-034

- Severity: P3
- Status: Fixed
- Description: Gallery tag grouping could create blank groups from empty tag strings.
- User Impact: Gallery could show an unnamed group that looks broken.
- Files: `v1.0/src/store/selectors.ts`
- Suggested Fix: Trim and filter tag keys before grouping, falling back to `未标记`.

### CM-035

- Severity: P3
- Status: Fixed
- Description: Gallery tag grouping recomputed trimmed tag keys twice.
- User Impact: Minor code quality and maintainability issue in a frequently used selector.
- Files: `v1.0/src/store/selectors.ts`
- Suggested Fix: Compute trimmed tag keys once in the tag grouping branch.

### CM-036

- Severity: P3
- Status: Fixed
- Description: Gallery screen had no direct entry to view all images.
- User Impact: Users had to open a specific group even when they wanted the complete image stream.
- Files: `v1.0/src/features/gallery/screens/GalleryScreen.tsx`
- Suggested Fix: Add a header action that opens `GalleryFull` without a group filter.

### CM-037

- Severity: P3
- Status: Fixed
- Description: Gallery full screen did not show the active grouping context when opened from the all-images action.
- User Impact: Users could lose context about the current gallery mode.
- Files: `v1.0/src/features/gallery/screens/GalleryFullScreen.tsx`
- Suggested Fix: Include the active filter label in the all-images title.

### CM-005

- Severity: P2
- Status: Fixed
- Description: `EditShop` saves `province` as the city for newly created shops.
- User Impact: Location metadata is inconsistent and future province/city filtering can produce incorrect groups.
- Files: `v1.0/src/features/coffee/screens/EditShopScreen.tsx`
- Suggested Fix: Add an explicit province field or derive province from a controlled location selector.

### CM-006

- Severity: P3
- Status: Fixed
- Description: `package.json` does not define `lint` or `test`, but the workflow expects `npm run lint`, `npm run typecheck`, and `npm run test`.
- User Impact: QA verification is inconsistent and regressions outside TypeScript can slip through.
- Files: `v1.0/package.json`
- Suggested Fix: Added temporary no-dependency scripts that run TypeScript static validation. True ESLint and unit/integration tests remain recommended.

### CM-007

- Severity: P3
- Status: Fixed
- Description: `npm run check` exports web successfully, but Expo reports vector icon font assets through `../v0.1/node_modules`, indicating dependency resolution is coupled to the sibling `v0.1` install.
- User Impact: Builds may become fragile if `v0.1/node_modules` is removed or if versions diverge between app folders.
- Files: `v1.0/package.json`, `v1.0/package-lock.json`
- Suggested Fix: Run a clean dependency install in `v1.0` and confirm asset resolution no longer depends on the sibling app folder.

## Backlog

- CM-051: `npm audit` still reports dependency vulnerabilities after a non-force audit fix. Risk: P2. Recommended handling: Expo/EAS compatibility upgrade pass; do not use `npm audit fix --force` without review.

### CM-038

- Severity: P3
- Status: Fixed
- Description: `v1.0/node_modules` is a symlink to `../v0.1/node_modules`.
- User Impact: `v1.0` is not dependency-isolated, so package upgrades or deletes in `v0.1` can affect `v1.0` builds.
- Files: `v1.0/node_modules`
- Suggested Fix: Replace the symlink with a real `v1.0/node_modules` install in a dedicated dependency hygiene pass.

### [ ] CM-051 Dependency audit reports vulnerabilities after clean install

- Severity: P2
- Source: code-review
- Description: A clean `npm install` in `v1.0` completed successfully but reported 23 vulnerabilities: 1 low, 16 moderate, and 6 high. A non-force `npm audit fix` updated the lockfile and dependency tree, but `npm audit` still reports 23 vulnerabilities. npm's remaining fixes require breaking changes such as upgrading Expo to 56.x or applying an invalid-looking `eas-cli@0.0.0` suggestion.
- Spec Reference: `CoffeeDairy-Mature-RN-Plan.md` engineering direction; AGENTS.md validation and dependency hygiene expectations.
- User Impact: Known vulnerable transitive dependencies remain in the app dependency tree and should be reviewed before release.
- Files: `v1.0/package.json`, `v1.0/package-lock.json`
- Suggested Fix: Run a dedicated Expo/EAS upgrade compatibility pass, review vulnerable transitive packages, and only use forced upgrades after Expo SDK, React Native, EAS CLI, native project, and web export checks.
- Status: Backlog; non-force audit fix attempted on 2026-06-09.

### [x] CM-052 Edit and compose screens still lack an explicit back-arrow control

- Severity: P1
- Source: user-feedback
- Description: Detail/gallery screens use `HeaderBackButton`, but edit screens still render a plain `取消` text action and the Compose add sheet only closes through the backdrop. Users therefore still experience key non-root flows as having no visible back button.
- Spec Reference: `CoffeeDairy-1.0.md` 4.1 顶部栏; user feedback on missing back button.
- User Impact: Users can feel trapped in edit/add flows or miss the hidden backdrop close behavior.
- Files: `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/coffee/screens/EditShopScreen.tsx`, `v1.0/src/features/coffee/screens/EditProductScreen.tsx`, `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`, `v1.0/src/features/compose/screens/ComposeScreen.tsx`
- Suggested Fix: Replace edit-screen text cancel actions with `HeaderBackButton` and add an explicit close/back button to the Compose sheet.
- Status: Fixed

### [x] CM-053 Expo app could fail to open from a restricted local run path

- Severity: P1
- Source: user-feedback
- Description: Running `expo start` inside the restricted sandbox cannot listen on localhost ports. Expo CLI then delegates to `freeport-async`, which repeatedly sees ports as unavailable and eventually crashes with `ERR_SOCKET_BAD_PORT` at port `65536`. Running the same Expo server outside the sandbox succeeds.
- Spec Reference: AGENTS.md validation workflow; `v1.0/README.md` app-directory run guidance.
- User Impact: The app can appear to be completely unable to open even though the bundle and runtime code are valid.
- Files: `v1.0/script/build_and_run.sh`, `v1.0/.codex/environments/environment.toml`
- Suggested Fix: Add a project-local Expo run script and Codex app Run actions so the app has a stable foreground run path with visible Metro logs.
- Status: Fixed

### [x] CM-054 Coffee timeline UI did not match v0.1 prototype structure

- Severity: P1
- Source: user-feedback
- Description: The `v1.0` Coffee timeline used a generic header, red chip tabs, and compact list cards. This differed sharply from the approved `v0.1` prototype, which uses a top tab bar, left-side timeline date/axis, large rounded cards, a shop section, divider, and a separate `查看本次打卡` row.
- Spec Reference: `docs/superpowers/specs/2026-06-08-v1-ui-match-v0-design.md`; `v0.1/src/prototype/CoffeeAppPrototype.tsx`; user screenshot comparison.
- User Impact: The main Coffee page felt visually worse than the accepted prototype and failed the user's explicit UI consistency expectation.
- Files: `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`
- Suggested Fix: Rebuild the Coffee timeline view using the `v0.1` TopTabs/TimelinePage structure while preserving `v1.0` data selectors and navigation targets.
- Status: Fixed

### [x] CM-055 Calendar UI did not match v0.1 prototype structure

- Severity: P1
- Source: user-feedback
- Description: The `v1.0` Calendar screen still used a generic header, plain month controls, border-heavy square grid, dot markers, and standard entity rows. The accepted `v0.1` prototype uses a quieter month bar, rounded calendar card, selected date circle, coffee/handmade icon markers, and a dedicated agenda card.
- Spec Reference: `v0.1/src/prototype/CoffeeAppPrototype.tsx` CalendarPage; user feedback asking why calendar was not changed.
- User Impact: Calendar remains visually inconsistent with the prototype even after Coffee timeline alignment.
- Files: `v1.0/src/features/calendar/screens/CalendarScreen.tsx`
- Suggested Fix: Rebuild Calendar screen with the v0.1 calendar card and agenda card structure while preserving v1.0 state selectors and navigation.
- Status: Fixed

### [x] CM-056 Edit screens omit required edit-mode delete controls

- Severity: P2
- Source: spec-audit
- Description: Several edit screens render save/cancel controls but do not show the spec-required edit-mode delete action. `EditCheckinScreen`, `EditShopScreen`, `EditProductScreen`, and `EditDiaryScreen` all detect an existing record, but none renders a delete button in the edit form. Delete actions exist on some detail screens, but the 1.0 spec explicitly requires edit-mode delete controls.
- Spec Reference: `CoffeeDairy-1.0.md` 4.3 删除规则; 6.4.1 `/Cafe/FootPrint/Edit`; 6.7.1 `/Cafe/Shop/Edit`; 6.9.1 `/Cafe/Product/Edit`; 7.7.1 `/HandMade/Diary/Edit`.
- User Impact: Users editing an existing record cannot complete the delete workflow from the edit page where the spec says it should be available, making delete behavior inconsistent across entity types.
- Files: `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/coffee/screens/EditShopScreen.tsx`, `v1.0/src/features/coffee/screens/EditProductScreen.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
- Suggested Fix: Add edit-mode destructive delete actions with confirmation dialogs, reuse existing store delete actions, and navigate back to the relevant list/detail fallback after deletion.
- Status: Fixed

### [x] CM-057 Image reference model cannot store per-record tags or linked entities

- Severity: P1
- Source: spec-audit
- Description: The `v1.0` model stores tags globally on `ImageAsset` and stores only `imageIds` on shops, products, checkins, reviews, and diaries. The spec requires each checkin image to carry its own `tags` and optional `linkedProductToken`, and each diary image to carry its own `tags` and optional `linkedReviewToken`. The current model cannot represent the same physical image with different tags in different records, cannot associate a checkin image to a selected product, and cannot associate a diary image to a selected review item.
- Spec Reference: `CoffeeDairy-1.0.md` 3.4 Cafe 打卡图片; 3.6 HandMade 日记图片; 3.7 图片存储规则; 6.3.1 图片区域; 6.4.1 图片关联商品; 7.7.1 图片关联评测物品; 9.2 Gallery 分组规则.
- User Impact: Product/gear gallery grouping is incomplete, deleting products or reviews cannot clear image-level links as specified, and editing an image tag would affect the whole asset instead of just the current record reference.
- Files: `v1.0/src/types/coffee.ts`, `v1.0/src/data/schema.ts`, `v1.0/src/store/CoffeeStore.tsx`, `v1.0/src/store/selectors.ts`, `v1.0/src/services/images/imageReferences.ts`, `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`, `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`
- Suggested Fix: Introduce image-reference records or embedded reference objects for checkin and diary images, migrate current `imageIds` into reference arrays, and update selectors/gallery/delete flows to use reference-level tags and links while keeping `ImageAsset` as the physical asset.
- Status: Fixed

### [x] CM-058 Gallery preview is read-only and lacks required image management actions

- Severity: P2
- Source: spec-audit
- Description: `ImagePreviewScreen` displays the image, tags, previous/next controls, and navigable references, but it does not provide the required delete action or edit-tag action. It also cannot warn that deleting a shared image only removes the current reference because the route payload does not identify a specific reference to delete.
- Spec Reference: `CoffeeDairy-1.0.md` 9.3 Gallery 页面功能; 9.4 `/Gallery/Preview` 大图预览页; 11.1 通用错误 and 删除确认.
- User Impact: Users can inspect images but cannot manage them from the preview page, blocking the specified gallery cleanup workflow.
- Files: `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`, `v1.0/src/types/navigation.ts`, `v1.0/src/store/CoffeeStore.tsx`
- Suggested Fix: Pass a reference identifier into preview, add edit-tag and delete controls, confirm destructive actions, and remove only the current entity reference unless the image is unreferenced everywhere.
- Status: Fixed

### [x] CM-059 Checkin and diary image sections cannot remove or annotate selected images

- Severity: P1
- Source: spec-audit
- Description: `EditCheckinScreen` and `EditDiaryScreen` can add images, but selected images render as passive `ImageTile` components. Users cannot remove a selected image before saving, cannot edit tags, and cannot set the required product/review association when choosing `商品名`, `器具`, or `咖啡豆` tags.
- Spec Reference: `CoffeeDairy-1.0.md` 6.4.1 `/Cafe/FootPrint/Edit`; 6.4.2 图片关联商品; 7.7.1 `/HandMade/Diary/Edit`; 7.7.2 图片关联评测物品.
- User Impact: A mistaken image selection forces users to abandon or save the wrong image set, and required tag/link metadata cannot be captured during record creation.
- Files: `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`, `v1.0/src/types/coffee.ts`, `v1.0/src/store/CoffeeStore.tsx`
- Suggested Fix: Add per-image remove controls, tag editing UI, and constrained linked-product/linked-review pickers tied to the current checkin products or diary reviews. This likely depends on CM-057's reference-level image model.
- Status: Fixed

### [ ] CM-060 Cafe map remains a placeholder and shop coordinates are not modeled

- Severity: P2
- Source: spec-audit / user-feedback
- Description: The Cafe top navigation previously exposed a `地图` tab, but it only rendered an explanatory placeholder and an unlocated shop list. Per user direction on 2026-06-19, that tab is now hidden until map work returns to scope. The shop model and edit screen still do not include latitude/longitude fields, so even manually entered coordinates cannot make a shop appear as a map marker.
- Spec Reference: `CoffeeDairy-1.0.md` 3.2 店铺数据; 6.10 `/Cafe/Map` 店铺地图页; 12.1 Cafe 验收.
- User Impact: Map behavior is intentionally unavailable for now; users no longer see a placeholder map page, but coordinate entry and map markers remain future work.
- Files: `v1.0/src/types/coffee.ts`, `v1.0/src/data/schema.ts`, `v1.0/src/features/coffee/screens/EditShopScreen.tsx`, `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`
- Suggested Fix: Deferred by user on 2026-06-19. When the map returns, add optional coordinate fields to shops, expose them in shop edit, persist/migrate them, and replace the hidden tab with a real-state map surface or map SDK.
- Status: Deferred; Cafe map tab hidden in `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`.

### [ ] CM-061 Checkin edit cannot create a missing shop or return with the draft intact

- Severity: P1
- Source: spec-audit
- Description: `EditCheckinScreen` lets users choose existing shops and create a missing product, but it has no `新建店铺` entry. The navigation types also have no return-to-checkin draft path for `EditShop`, so a user who starts a checkin and discovers the shop is missing must abandon the draft, create the shop elsewhere, then recreate the checkin input.
- Spec Reference: `CoffeeDairy-1.0.md` 6.4.1 `/Cafe/FootPrint/Edit`; 6.4.2 新建店铺回填 and 保存后跳转打卡详情页.
- User Impact: A core new-checkin flow loses user context whenever the shop does not already exist.
- Files: `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/coffee/screens/EditShopScreen.tsx`, `v1.0/src/types/navigation.ts`
- Suggested Fix: Add a `新建店铺` control to the checkin editor, pass a preserved checkin draft into `EditShop`, and return to `EditCheckin` with the created shop selected.
- Status: Backlog

### [x] CM-062 Manual gallery management is missing from shop, product, and review edit pages

- Severity: P1
- Source: spec-audit
- Description: `EditShopScreen` and `EditProductScreen` only let users pick or replace a cover image, while their `图片库`/image handling is a global recent-image selector or implicit cover-only append. `EditReviewScreen` saves `imageIds` as only the cover image. None of these edit pages provides first-class add/remove controls for the spec-required manual gallery separate from automatically aggregated record images.
- Spec Reference: `CoffeeDairy-1.0.md` 3.2 店铺 `manualGallery`; 3.3 商品 `manualGallery`; 3.5 评测 `gallery`; 6.7.1 `/Cafe/Shop/Edit`; 6.9.1 `/Cafe/Product/Edit`; 7.4.1 `/HandMade/Review/Edit`.
- User Impact: Users cannot curate shop, product, or review galleries from the edit pages, and choosing a cover can unintentionally be the only way to affect gallery references.
- Files: `v1.0/src/components/common/ImageGalleryEditor.tsx`, `v1.0/src/store/selectors.ts`, `v1.0/src/features/coffee/screens/EditShopScreen.tsx`, `v1.0/src/features/coffee/screens/EditProductScreen.tsx`, `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`, `v1.0/src/features/coffee/screens/ProductDetailScreen.tsx`, `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`, `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
- Suggested Fix: Model manual gallery image references distinctly enough for each entity, expose add/remove UI in the three edit pages, keep cover selection separate, and preserve automatic aggregation in detail/gallery selectors.
- Status: Fixed

### [ ] CM-063 Checkin shop switching silently clears selected products and product image links

- Severity: P2
- Source: spec-audit
- Description: Tapping any shop chip in `EditCheckinScreen` immediately sets the new shop, clears all selected products, and clears every image `linkedProductId`. The spec requires prompting the user when selected products no longer belong to the new shop before clearing invalid product selections.
- Spec Reference: `CoffeeDairy-1.0.md` 6.4.2 切换店铺时商品候选更新 and 不合法商品提示清空.
- User Impact: Users can lose product selections and image-product associations with a single accidental tap and no warning.
- Files: `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
- Suggested Fix: Detect whether the current product selection or image product links would be invalid under the target shop, show a confirmation dialog, and only clear affected selections after confirmation.
- Status: Backlog

### [ ] CM-064 Review edit still lacks category-specific attributes and optional unrated state

- Severity: P2
- Source: spec-audit
- Description: `EditReviewScreen` now captures base purchase fields and category-specific rating labels, but it still does not expose category-specific attributes such as equipment subtype, bean type, roast level, or origin. It also defaults every rating field to `4` and validates all ratings as required, while the spec allows records with no ratings to display `未评分`.
- Spec Reference: `CoffeeDairy-1.0.md` 3.5 HandMade 评测数据; 7.2.2 综合评分规则; 7.4.1 `/HandMade/Review/Edit`; 7.4.2 动态字段; 7.4.3 表单校验.
- User Impact: Users cannot enter important review metadata for beans/equipment, and saving a review fabricates scores even when the user has not rated the item.
- Files: `v1.0/src/types/coffee.ts`, `v1.0/src/data/schema.ts`, `v1.0/src/store/CoffeeStore.tsx`, `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`, `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
- Suggested Fix: Add persisted optional category-specific fields, render them based on selected category, allow empty rating inputs, and make detail/list average logic treat empty ratings as `未评分`.
- Status: Backlog

### [ ] CM-065 Diary edit lacks create-review flow and custom brewing parameters

- Severity: P1
- Source: spec-audit
- Description: `EditDiaryScreen` lets users select existing reviews, but it has no `新建评测物品` entry and no draft-return navigation when a required bean or gear review is missing. The form also only has free-text `豆子`/`器具`/`方法` fields and does not model or edit the spec-required custom brewing parameter key-value list.
- Spec Reference: `CoffeeDairy-1.0.md` 3.6 HandMade 日记数据; 7.6.1 冲煮参数区域; 7.7.1 `/HandMade/Diary/Edit`; 7.7.2 关联评测物品 and 冲煮参数增删.
- User Impact: Users must leave the diary draft to create missing review items, and cannot capture structured brew parameters such as water temperature, grind size, ratio, time, or custom fields.
- Files: `v1.0/src/types/coffee.ts`, `v1.0/src/data/schema.ts`, `v1.0/src/store/CoffeeStore.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`, `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`, `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`, `v1.0/src/types/navigation.ts`
- Suggested Fix: Add diary draft navigation through review creation, return with the created review selected, add a persisted parameters array, and render add/edit/delete controls plus detail display for parameter rows.
- Status: Backlog

### CM-039

- Severity: P2
- Status: Fixed
- Description: `formatMonthLabel` could render `NaN月` for malformed month strings.
- User Impact: Legacy malformed dates could leak broken month labels into timelines or galleries.
- Files: `v1.0/src/utils/date.ts`
- Suggested Fix: Validate the month string before formatting and fall back to `日期未设置`.

### CM-040

- Severity: P3
- Status: Fixed
- Description: Handmade review categories were recomputed twice in the same render branch.
- User Impact: Minor avoidable selector work and noisier JSX.
- Files: `v1.0/src/features/handmade/screens/HandmadeHomeScreen.tsx`
- Suggested Fix: Memoize `reviewCategories(data)` once per data change.

### CM-041

- Severity: P3
- Status: Fixed
- Description: Gallery full-screen image grid JSX indentation was inconsistent.
- User Impact: No runtime impact, but it made the preview mapping harder to scan safely.
- Files: `v1.0/src/features/gallery/screens/GalleryFullScreen.tsx`
- Suggested Fix: Normalize JSX indentation around the image tile `Pressable`.

### CM-042

- Severity: P3
- Status: Fixed
- Description: Review rating rows used rating label as the React key.
- User Impact: Duplicate rating labels could trigger key collisions and unstable row rendering.
- Files: `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
- Suggested Fix: Include the rating index in the row key.

### [x] CM-043 Deleting a shop removed historical checkins

- Severity: P1
- Source: spec-audit
- Description: `deleteShop` removed every checkin whose `shopId` matched the deleted shop.
- Spec Reference: `CoffeeDairy-1.0.md` 4.3 删除规则; 6.2.3 已删除店铺历史打卡降级显示.
- User Impact: Deleting a shop caused historical visit records to be lost instead of preserved.
- Files: `v1.0/src/store/CoffeeStore.tsx`, `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`
- Suggested Fix: Delete the shop and its products, preserve checkins, and remove only product references belonging to the deleted shop.
- Status: Fixed

### [x] CM-044 Checkins did not persist a shop snapshot name

- Severity: P1
- Source: spec-audit
- Description: The checkin model lacked `shopSnapshotName`, and checkin save/migration did not capture the shop name for later deleted-shop display.
- Spec Reference: `CoffeeDairy-1.0.md` 3.4 Cafe 打卡数据; 6.4.2 保存时写入 `shopSnapshotName`.
- User Impact: After deleting a shop, preserved checkins could not show the original shop name or a clear history fallback.
- Files: `v1.0/src/types/coffee.ts`, `v1.0/src/data/schema.ts`, `v1.0/src/data/seed.ts`, `v1.0/src/store/CoffeeStore.tsx`, `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`, `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`, `v1.0/src/features/calendar/screens/CalendarScreen.tsx`, `v1.0/src/services/images/imageReferences.ts`
- Suggested Fix: Add `shopSnapshotName`, populate it on save and migration, and render it when the live shop is missing.
- Status: Fixed

### [x] CM-045 Visit and purchase counts were displayed from stored counters

- Severity: P2
- Source: spec-audit
- Description: Shop visit count and product purchase count were shown from `shop.visits` and `product.purchases` rather than being derived from checkins.
- Spec Reference: `CoffeeDairy-1.0.md` 3.2 店铺访问次数; 3.3 商品购买次数; 6.6.2 and 6.8.2 derived count rules.
- User Impact: Counts could drift from real user history after creating, deleting, or editing checkins.
- Files: `v1.0/src/store/selectors.ts`, `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`, `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`, `v1.0/src/features/coffee/screens/ProductDetailScreen.tsx`
- Suggested Fix: Add selector helpers that derive counts from `checkins` and use them in all displayed Cafe counts.
- Status: Fixed

### [x] CM-046 v1.0 shared UI did not match the v0.1 visual language

- Severity: P2
- Source: user-feedback
- Description: The `v1.0` theme, shared components, bottom navigation, and Compose modal used a more generic full-screen app style instead of the `v0.1` warm canvas, floating bottom nav, raised red add button, and soft add menu that the user preferred.
- Spec Reference: `docs/superpowers/specs/2026-06-08-v1-ui-match-v0-design.md`; `CoffeeDairy-1.0.md` 2.1 主导航; 5 Compose 新增弹层.
- User Impact: `v1.0` felt visually disconnected from the approved prototype even though its data and architecture were more mature.
- Files: `v1.0/src/theme/index.ts`, `v1.0/src/components/common/UI.tsx`, `v1.0/src/application/RootNavigator.tsx`, `v1.0/src/features/compose/screens/ComposeScreen.tsx`
- Suggested Fix: Align shared UI tokens and shell components with `v0.1` while preserving React Navigation and `v1.0` business behavior.
- Status: Fixed

### [x] CM-047 Detail, edit, gallery, and preview screens had no visible back/cancel action

- Severity: P1
- Source: user-feedback
- Description: React Navigation headers are hidden in `v1.0`, but the custom `Header` did not expose a left action and stack/modal screens did not render their own back or cancel control.
- Spec Reference: `CoffeeDairy-1.0.md` 4.1 顶部栏; `docs/superpowers/specs/2026-06-08-v1-ui-match-v0-design.md` 通用组件/Header.
- User Impact: Users could enter detail, edit, gallery full-screen, or image preview pages without an obvious way to return or cancel.
- Files: `v1.0/src/components/common/UI.tsx`, `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`, `v1.0/src/features/coffee/screens/ProductDetailScreen.tsx`, `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`, `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`, `v1.0/src/features/coffee/screens/EditShopScreen.tsx`, `v1.0/src/features/coffee/screens/EditProductScreen.tsx`, `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`, `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`, `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`, `v1.0/src/features/gallery/screens/GalleryFullScreen.tsx`, `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`
- Suggested Fix: Add left-side header actions and wire stack/detail/gallery screens to `返回`, edit screens to `取消`.
- Status: Fixed

### [x] CM-048 Cafe top navigation lacked the Map tab

- Severity: P2
- Source: spec-audit
- Description: `CoffeeHomeScreen` only exposed `打卡` and `店铺` tabs, while the 1.0 spec requires Cafe top navigation to include `打卡`, `店铺`, and `地图`.
- Spec Reference: `CoffeeDairy-1.0.md` 6.1 Cafe 顶部导航; 6.10 `/Cafe/Map` 店铺地图页.
- User Impact: Users had no Cafe map entry point, and future map behavior had no stable page surface.
- Files: `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`
- Suggested Fix: Add a `地图` tab and render a real-state map entry/fallback list until coordinates and map SDK are implemented.
- Status: Fixed

### [x] CM-049 HandMade diaries lack review-token relationships

- Severity: P1
- Source: spec-audit
- Description: The `Diary` model stores `bean`, `gear`, and `combo` as text but does not store `reviewTokens`, `beanToken`, or `gearToken`. Review detail therefore cannot reliably show related diaries, and deleting a review cannot remove diary references according to the spec.
- Spec Reference: `CoffeeDairy-1.0.md` 3.6 HandMade 日记数据; 4.3 删除规则; 7.3.1 关联日记; 7.5.2 日记编辑功能.
- User Impact: HandMade review/diary relationships are not durable; deleting reviews cannot preserve diaries while cleaning references as specified.
- Files: `v1.0/src/types/coffee.ts`, `v1.0/src/data/schema.ts`, `v1.0/src/data/seed.ts`, `v1.0/src/store/CoffeeStore.tsx`, `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`, `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`, `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`
- Suggested Fix: Add diary review token fields, migrate old text-only diaries safely, update diary edit/detail screens to select and render review links, and make `deleteReview` remove references from diaries.
- Status: Fixed

### [x] CM-050 Review edit form omits required purchase, link, rating, and delete behavior

- Severity: P1
- Source: spec-audit
- Description: The review edit screen only captures name, brand, category, price, image, and note. It does not expose purchase date, purchase channel, channel link, category-specific rating dimensions, URL validation, numeric price validation, or edit-mode deletion, even though the review model/detail flow depends on those fields.
- Spec Reference: `CoffeeDairy-1.0.md` 3.5 HandMade 评测数据; 7.3 `/HandMade/Review/:token`; 7.4 `/HandMade/Review/Edit`.
- User Impact: Users cannot create complete review records from the form, can save invalid purchase/link data, and must leave the edit screen to delete a review.
- Files: `v1.0/src/types/coffee.ts`, `v1.0/src/data/schema.ts`, `v1.0/src/data/seed.ts`, `v1.0/src/store/CoffeeStore.tsx`, `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`, `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
- Suggested Fix: Add a channel link field to persisted reviews, render and validate purchase fields in the edit form, expose category-specific rating inputs, show edit-mode deletion, and render/open channel links in review detail.
- Status: Fixed
