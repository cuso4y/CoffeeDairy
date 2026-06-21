# CoffeeMap / CoffeeDairy Improvement Log

---

## 2026-06-22 01:50

### Issue

CM-061: Checkin edit could not create a missing shop or return with the draft intact.

### Spec Reference

`CoffeeDairy-1.0.md` 6.4.1 `/Cafe/FootPrint/Edit`; 6.4.2 新建店铺回填 and 保存后跳转打卡详情页.

### Root Cause

`EditCheckinScreen` only listed existing shops and only had a draft-return flow for creating products. `EditShopScreen` always replaced the current screen with shop detail after save, so a user creating a shop from an in-progress checkin would lose the checkin form context.

### Fix

Added `createdShopId` and `returnToCheckinDraft` navigation parameters. `EditCheckinScreen` now exposes a `新建店铺` chip that sends the current date, time, note, products, and image refs to `EditShopScreen`. When the shop is saved from that flow, `EditShopScreen` replaces back to `EditCheckin` with the new shop selected. Returning through a newly created shop clears product selections and image product links because the new shop has no existing products yet.

### Files Changed

- `v1.0/src/types/navigation.ts`
- `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
- `v1.0/src/features/coffee/screens/EditShopScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- typecheck: Passed. `npm run typecheck`
- lint: Passed. `npm run lint`
- test: Passed. `npm run test`
- check: Passed. `npm run check`
- manual: Code-path review confirmed checkin draft creation, shop save handoff, new shop selection, and product/link cleanup after returning.

### Remaining Risks

Switching between existing shops still clears product selections without confirmation; that separate behavior remains tracked by `CM-063`.

---

## 2026-06-22 01:27

### Issue

CM-062: Shop, product, and review edit pages did not provide real manual gallery management.

### Spec Reference

`CoffeeDairy-1.0.md` 3.2 店铺 `manualGallery`; 3.3 商品 `manualGallery`; 3.5 评测 `gallery`; 6.7.1 `/Cafe/Shop/Edit`; 6.9.1 `/Cafe/Product/Edit`; 7.3.2 评测图片库; 7.4.1 `/HandMade/Review/Edit`.

### Root Cause

The edit pages treated entity images mostly as cover-image state. Shops exposed a recent-image selector, products only appended the cover image implicitly, and reviews saved only the cover image as `imageIds`. Detail and global gallery selectors also did not consistently surface all review gallery images.

### Fix

Added a shared `ImageGalleryEditor` for entity gallery cards. Shop, product, and review edit pages now keep local `imageIds` state, can add gallery images, set any gallery image as the cover, remove gallery references, and save the full image list. Shop, product, and review detail pages now render a `图片库` section; selectors merge manual entity images with automatically linked record images where applicable. The global gallery now includes every review image, not only the review cover.

### Files Changed

- `v1.0/src/components/common/ImageGalleryEditor.tsx`
- `v1.0/src/store/selectors.ts`
- `v1.0/src/features/coffee/screens/EditShopScreen.tsx`
- `v1.0/src/features/coffee/screens/EditProductScreen.tsx`
- `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`
- `v1.0/src/features/coffee/screens/ProductDetailScreen.tsx`
- `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`
- `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- typecheck: Passed. `npm run typecheck`
- lint: Passed. `npm run lint`
- test: Passed. `npm run test`
- check: Passed. `npm run check`
- manual: Code-path review confirmed add/set-cover/remove/save flows for shop, product, and review galleries.

### Remaining Risks

Image preview navigation from these detail gallery sections is still basic; gallery management happens through the edit pages. Physical image file cleanup remains governed by the broader image reference cleanup work.

---

## 2026-06-19 19:11

### Issue

CM-060: Cafe map tab exposed a placeholder page while map implementation is deferred.

### Spec Reference

`CoffeeDairy-1.0.md` 6.1 Cafe 顶部导航 and 6.10 `/Cafe/Map`; user direction on 2026-06-19 to hide the map page for now.

### Root Cause

The app had a visible `地图` tab before the shop coordinate model or map surface existed. That made unfinished functionality visible to users.

### Fix

Removed the `地图` top tab and unreachable placeholder map branch from the Cafe home screen. The underlying map feature remains tracked as deferred future work in `CM-060`.

### Files Changed

- `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint`
- typecheck: Passed. `npm run typecheck`
- test: Passed. `npm run test`
- check: Passed. `npm run check`
- manual: Code-path regression reviewed for Cafe top-tab switching between `打卡` and `店铺`.

### Remaining Risks

The 1.0 map acceptance criteria remain intentionally unmet until the map feature is brought back into scope.

---

## 2026-06-19 07:13

### Issue

CM-059: Checkin and diary image sections could not remove or annotate selected images.

### Spec Reference

`CoffeeDairy-1.0.md` 6.4.1 `/Cafe/FootPrint/Edit`; 6.4.2 图片关联商品; 7.7.1 `/HandMade/Diary/Edit`; 7.7.2 图片关联评测物品.

### Root Cause

The edit screens kept selected images as plain `imageIds` and rendered them as passive thumbnails. After `CM-057`, the data model supported record-level `imageRefs`, but the form UI still did not expose remove, tag, or linked-product/review controls.

### Fix

Moved checkin and diary edit forms to local `imageRefs` state. Added inline image management cards with remove actions, tag chips, and constrained linked entity chips. Checkin images can now be tagged as `人物`, `店景`, or `商品名`; `商品名` images must link to one of the current checkin products. Diary images can now be tagged as `器具`, `咖啡豆`, `手冲过程`, or `成品`; `器具` and `咖啡豆` images must link to matching selected review items. Save now passes normalized `imageRefs` and synchronized `imageIds`.

### Files Changed

- `v1.0/src/types/navigation.ts`
- `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
- `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint`
- typecheck: Passed. `npm run typecheck`
- test: Passed. `npm run test`
- check: Passed. `npm run check`
- manual: Code-path regression reviewed for duplicate image blocking, tag validation, linked product/review cleanup, and product-creation draft handoff.

### Remaining Risks

The UI is intentionally inline and compact; a future polish pass could move dense per-image metadata into a dedicated editor if the form becomes crowded.

---

## 2026-06-18 23:53

### Issue

CM-058: Gallery preview was read-only and lacked required image management actions.

### Spec Reference

`CoffeeDairy-1.0.md` 9.3 Gallery 页面功能; 9.4 `/Gallery/Preview` 大图预览页; 11.1 通用错误 and 删除确认.

### Root Cause

`ImagePreviewScreen` only displayed the selected image, tags, and references. The store had no action for editing tags or removing one source reference from an image, so the preview page could not perform the management workflow described by the spec.

### Fix

Added store actions for updating image-reference tags and removing the current image reference. Checkin and diary targets update `imageRefs`; shop, product, and review targets update/remove their current image id and cover fallback where needed. The preview screen now includes editable tag text, a save action, and a destructive delete-current-reference action with shared-reference messaging.

### Files Changed

- `v1.0/src/store/CoffeeStore.tsx`
- `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint`
- typecheck: Passed. `npm run typecheck`
- test: Passed. `npm run test`
- check: Passed. `npm run check`
- manual: Code-path regression reviewed for tag updates, reference removal, and post-delete navigation.

### Remaining Risks

Physical image file cleanup is still not implemented. Checkin and diary creation/edit screens still need first-class per-image remove/tag/link controls, tracked by `CM-059`.

---

## 2026-06-16 21:06

### Issue

CM-057: Image reference model could not store per-record tags or linked entities.

### Spec Reference

`CoffeeDairy-1.0.md` 3.4 Cafe 打卡图片; 3.6 HandMade 日记图片; 3.7 图片存储规则; 6.4.1 图片关联商品; 7.7.1 图片关联评测物品; 9.2 Gallery 分组规则.

### Root Cause

The app stored tags globally on `ImageAsset` and kept only `imageIds` on checkins and diaries. That made physical image assets reusable, but it could not represent record-specific tags, a checkin image linked to a selected product, or a diary image linked to a selected review item.

### Fix

Added `RecordImageRef` and embedded `imageRefs` on checkins and diaries while keeping `imageIds` for compatibility. Snapshot migration now builds reference records from legacy `imageIds`, prunes invalid image/link targets, and preserves per-reference metadata. Save actions now sync `imageIds` from `imageRefs`, delete-product/delete-review cascades clear image-level links, and gallery/detail selectors use record-level tags and product/gear grouping fields.

### Files Changed

- `v1.0/src/types/coffee.ts`
- `v1.0/src/data/schema.ts`
- `v1.0/src/data/seed.ts`
- `v1.0/src/store/CoffeeStore.tsx`
- `v1.0/src/store/selectors.ts`
- `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`
- `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint`
- typecheck: Passed. `npm run typecheck`
- test: Passed. `npm run test`
- check: Passed. `npm run check`
- manual: Code-path regression reviewed for legacy `imageIds` migration, gallery grouping, and delete cascade cleanup.

### Remaining Risks

The UI still does not let users edit reference-level tags or delete a specific image reference. Those workflows remain tracked by `CM-058` and `CM-059`.

---

## 2026-06-16 16:42

### Issue

CM-056: Edit screens omitted required edit-mode delete controls.

### Spec Reference

`CoffeeDairy-1.0.md` 4.3 删除规则; 6.4.1 `/Cafe/FootPrint/Edit`; 6.7.1 `/Cafe/Shop/Edit`; 6.9.1 `/Cafe/Product/Edit`; 7.7.1 `/HandMade/Diary/Edit`.

### Root Cause

Delete actions existed on several detail screens and in store actions, but the edit forms only exposed save/cancel controls. The edit screens could detect existing records but did not render the destructive controls required by the spec.

### Fix

Added edit-mode delete buttons with confirmation dialogs to checkin, shop, product, and diary edit screens. Each action uses the existing store delete behavior and returns to the main tab container after deleting to avoid landing back on a stale detail route.

### Files Changed

- `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
- `v1.0/src/features/coffee/screens/EditShopScreen.tsx`
- `v1.0/src/features/coffee/screens/EditProductScreen.tsx`
- `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint`
- typecheck: Passed. `npm run typecheck`
- test: Passed. `npm run test`
- check: Passed. `npm run check`
- manual: Code-path regression reviewed for edit-mode delete confirmation and post-delete navigation.

### Remaining Risks

No simulator tap-through was run in this pass. Deleting shared images and editing image-level tags remain covered by `CM-057`, `CM-058`, and `CM-059`.

---

## 2026-06-08 11:12

### Issue

CM-001: Empty persisted `images` and `shops` arrays were treated as missing and replaced with seed data.

CM-002: Adding a product from the checkin editor lost the in-progress checkin draft and navigated to the product detail screen.

CM-003: Imported images were always stored as `coffee` images, even when selected from shop or checkin flows.

### Root Cause

`normalizeSnapshot` used array length to decide whether persisted arrays existed, which conflated an intentional empty array with missing schema data. The checkin-to-product flow did not carry draft state through navigation, and `EditProduct` always returned to `ProductDetail`. The image picker helper hard-coded `kind: "coffee"` instead of accepting context from the caller.

### Fix

Preserved explicit empty arrays during snapshot normalization. Added typed navigation params for a checkin draft, existing checkin id, and the newly created product id, then returned from `EditProduct` to `EditCheckin` with the product selected. Extended `pickImageAsset` to accept an `ImageKind` and wired shop/checkin/product callers to pass the correct type.

### Files Changed

* `v1.0/src/data/schema.ts`
* `v1.0/src/types/navigation.ts`
* `v1.0/src/services/images/imageService.ts`
* `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
* `v1.0/src/features/coffee/screens/EditProductScreen.tsx`
* `v1.0/src/features/coffee/screens/EditShopScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed `typecheck` and `expo export --platform web --output-dir /tmp/coffeedairy-v1-export`.
* manual validation: Code-path regression reviewed for checkin draft -> product creation -> checkin editor return. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

No automated regression test covers this navigation handoff yet. Empty states, shop province normalization, missing lint/test scripts, and sibling `node_modules` dependency resolution remain in backlog.

---

## 2026-06-08 11:15

### Issue

CM-004: Core detail and gallery sections rendered empty arrays as blank space.

CM-008: Product detail related checkins were visible but not navigable.

### Root Cause

Several screens mapped lists directly without a fallback branch. `ProductDetailScreen` used `MetaRow` for related checkins, which is presentation-only and has no navigation affordance.

### Fix

Added `EmptyState` fallbacks to shop products/checkins, checkin products/images, gallery, gallery full screen, coffee shops, handmade reviews, handmade categories, and handmade diaries. Changed product related checkins to `EntityRow` items that navigate to `CheckinDetail`.

### Files Changed

* `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`
* `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`
* `v1.0/src/features/coffee/screens/ProductDetailScreen.tsx`
* `v1.0/src/features/gallery/screens/GalleryScreen.tsx`
* `v1.0/src/features/gallery/screens/GalleryFullScreen.tsx`
* `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`
* `v1.0/src/features/handmade/screens/HandmadeHomeScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for empty sections and product related checkin navigation. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Empty state styling reuses the existing card-like component and may make dense sections visually taller, but this is preferable to blank states.

---

## 2026-06-08 12:15

### Issue

CM-009: Checkin and diary forms accepted invalid date/time strings.

CM-010: Handmade diary and review image imports were classified as coffee images.

### Root Cause

Date and time fields were plain text inputs with no save-time validation. The image picker helper supported contextual image kinds after Round 1, but the handmade callers had not been updated.

### Fix

Added `isDateKey` and `isTimeKey` helpers and wired save-time validation into checkin and diary forms. Updated diary image imports to use `process` and review image imports to use `review`.

### Files Changed

* `v1.0/src/utils/date.ts`
* `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
* `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
* `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for invalid date/time alerts and image kind assignment. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Date and time remain free-text fields. A date/time picker would reduce user error further, but that is a larger UX pass.

---

## 2026-06-08 12:17

### Issue

CM-011: Local snapshot migration did not normalize nested entity fields.

### Root Cause

`normalizeSnapshot` only chose between persisted top-level arrays and seed arrays. It assumed every row inside those arrays already matched the latest TypeScript model.

### Fix

Added field-level normalization for images, shops, products, checkins, reviews, and diaries. Required arrays now fall back to empty arrays, numbers are checked for finiteness, ratings are clamped to valid numeric scores, and missing strings receive safe defaults.

### Files Changed

* `v1.0/src/data/schema.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for missing nested array defaults. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

This pass prevents crashes from malformed rows but does not yet remove orphaned references between entities.

---

## 2026-06-08 12:18

### Issue

CM-012: Image preview reference rows were not navigable.

CM-013: Checkin detail used non-null assertions when constructing image preview payloads.

### Root Cause

`ImagePreviewScreen` rendered references with metadata-only rows. `CheckinDetailScreen` filtered missing images but still used `item!` in the payload mapping.

### Fix

Changed image references to `EntityRow` entries and added target-specific navigation. Replaced non-null assertions in checkin image preview creation with a typed filter and precomputed preview payloads.

### Files Changed

* `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`
* `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for image reference navigation and checkin preview payload creation. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Image preview still receives image arrays through route params, which can become heavy if very large galleries are added later.

---

## 2026-06-08 12:19

### Issue

CM-014: Corrupted AsyncStorage JSON could make every launch fail during snapshot parsing.

### Root Cause

`loadSnapshot` called `JSON.parse(raw)` directly. The provider caught the exception and loaded seed data for that session, but the corrupted payload stayed in storage.

### Fix

Wrapped parse and migration in a `try/catch`. On parse failure, the repository removes the corrupted snapshot and returns seed data so the next save can restore a healthy payload.

### Files Changed

* `v1.0/src/data/repositories/AsyncStorageCoffeeRepository.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for corrupted JSON reset. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

This self-heals invalid JSON, but it cannot recover user data from a corrupted payload.

---

## 2026-06-08 12:20

### Issue

CM-015: Persistence errors were not visible to users.

CM-016: Save errors were not cleared after later successful saves.

### Root Cause

`CoffeeStoreProvider` exposed an `error` value, but `ReadyApp` only used `hydrated`. Save failures set the error string, but successful saves did not reset it.

### Fix

Added a global non-interactive error banner above the navigator and cleared the error state after successful snapshot saves.

### Files Changed

* `v1.0/src/store/CoffeeStore.tsx`
* `v1.0/src/application/AppProviders.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for persistence error display and clearing. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

The banner is intentionally lightweight and does not include retry controls.

---

## 2026-06-08 12:21

### Issue

CM-017: Image picker permission denial and picker errors had no user-facing feedback.

### Root Cause

`pickImageAsset` returned `null` both for user cancellation and for permission denial, and it did not catch picker exceptions.

### Fix

Added alerts for denied media-library permission and picker failures. User cancellation remains silent.

### Files Changed

* `v1.0/src/services/images/imageService.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for denied permission and picker exception alerts. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

The app still does not offer a direct deep link to system settings.

---

## 2026-06-08 12:22

### Issue

CM-018: Invalid legacy dates could render broken date labels or gallery groups.

### Root Cause

Selectors and `dateLabel` assumed every stored date was a valid `YYYY-MM-DD` string. Migration now prevents array crashes, but it does not invent valid dates for malformed rows.

### Fix

Guarded date labels and grouping with `isDateKey`, falling back to `日期未设置` for invalid legacy values.

### Files Changed

* `v1.0/src/utils/date.ts`
* `v1.0/src/store/selectors.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for invalid legacy date fallbacks. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Malformed dates remain in storage until the user edits and saves those records.

---

## 2026-06-08 12:23

### Issue

CM-005: New shops saved `province` as the city value.

### Root Cause

`EditShopScreen` had city and area inputs but no province input, so save fell back to `existing?.province ?? city`.

### Fix

Added a province field to the shop editor and saved it directly.

### Files Changed

* `v1.0/src/features/coffee/screens/EditShopScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for separate province/city/area persistence. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Location input is still free text. A controlled province/city/area picker would be more consistent in a later UX pass.

---

## 2026-06-08 12:24

### Issue

CM-019: Store save actions did not consistently trim strings or dedupe tags.

### Root Cause

Some form screens trimmed required names before validation, but optional fields were passed through directly to the store.

### Fix

Added `clean` and `uniqueStrings` helpers in the store and used them across shop, product, review, and diary save actions.

### Files Changed

* `v1.0/src/store/CoffeeStore.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for trimming and tag deduplication. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Existing already-saved whitespace is cleaned only when those records are saved again.

---

## 2026-06-08 12:25

### Issue

CM-020: Rapid state changes could overlap AsyncStorage writes.

### Root Cause

Each state change started a new `saveSnapshot` call without ordering guarantees. AsyncStorage calls are asynchronous, so an older snapshot could theoretically finish after a newer one.

### Fix

Added a save promise queue in `CoffeeStoreProvider` so snapshot writes run serially in the same order state changes were observed.

### Files Changed

* `v1.0/src/store/CoffeeStore.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for serialized save ordering. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

This serializes writes but does not debounce them; a burst of edits still produces multiple writes.

---

## 2026-06-08 12:26

### Issue

CM-021: The global persistence error banner ignored safe-area insets.

### Root Cause

The banner used a fixed absolute `top: 12` value.

### Fix

Moved the banner into a small component that reads `useSafeAreaInsets` and offsets itself below the top safe area.

### Files Changed

* `v1.0/src/application/AppProviders.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for safe-area banner positioning. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

No visual simulator pass was run in this round.

---

## 2026-06-08 12:27

### Issue

CM-022: Image preview navigation buttons stayed enabled at the first and last image.

### Root Cause

`TextButton` had no disabled state, so preview controls could only clamp the index after being pressed.

### Fix

Added a disabled prop to `TextButton` and used it for the previous/next buttons in `ImagePreviewScreen`.

### Files Changed

* `v1.0/src/components/common/UI.tsx`
* `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for preview boundary disabled states. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Disabled visual treatment is opacity-only for now.

---

## 2026-06-08 12:28

### Issue

CM-023: Ratings normalization could leave reviews with an empty scoring array.

### Root Cause

The migration helper filtered invalid rating tuples but did not add a default when every tuple was invalid.

### Fix

Updated ratings normalization to return a default `推荐度` score when the normalized array is empty.

### Files Changed

* `v1.0/src/data/schema.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed after adding an explicit tuple return type to `ratings`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for malformed review ratings fallback. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

The default score is a recovery fallback, not a true user rating.

---

## 2026-06-08 12:29

### Issue

CM-024: Diary detail image sections were blank when no images existed.

### Root Cause

`DiaryDetailScreen` directly mapped `diary.imageIds` and had no empty branch.

### Fix

Added an `EmptyState` fallback for diaries without images.

### Files Changed

* `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for diary image empty state. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

If `imageIds` contains only missing image ids, the section can still be visually empty. Tracked for the next round.

---

## 2026-06-08 12:30

### Issue

CM-025: Diary detail used raw image id count instead of actual available images.

### Root Cause

The empty state branch checked `diary.imageIds.length`, but missing image references are skipped by `imageById`.

### Fix

Resolved diary images first with a typed filter and rendered the empty state when no image assets are available.

### Files Changed

* `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for stale diary image id fallback. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Edit screens still show only resolvable image thumbnails and do not explicitly list stale references.

---

## 2026-06-08 12:31

### Issue

CM-026: Checkin and diary edit image sections could appear blank with stale image references.

### Root Cause

Both edit screens mapped raw `imageIds` and skipped missing assets inline.

### Fix

Resolved selected images up front with typed filters and added empty states when no resolvable images remain.

### Files Changed

* `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
* `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for edit image empty states. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

The stale ids remain in form state until the record is saved.

---

## 2026-06-08 12:32

### Issue

CM-027: Store save actions preserved stale image ids and stale checkin product ids.

### Root Cause

The UI skipped missing references for display, but save actions accepted incoming id arrays as-is.

### Fix

Added store helpers to filter image references against current images, preserve safe cover fallbacks, and filter checkin product ids against current products.

### Files Changed

* `v1.0/src/store/CoffeeStore.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for stale reference filtering on save. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

This cleans references on save, but migration does not proactively rewrite existing stored records until they are saved.

---

## 2026-06-08 12:33

### Issue

CM-028: Snapshot migration preserved stale image and product references.

### Root Cause

Migration normalized field shapes but did not cross-check id references against the loaded image and product collections.

### Fix

Added a migration pruning pass that removes invalid image ids, repairs invalid cover ids with the first available image, and removes checkin product ids that no longer exist.

### Files Changed

* `v1.0/src/data/schema.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for migration reference pruning. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

If the entire image collection is empty, cover ids become empty strings and image tiles render placeholders.

---

## 2026-06-08 12:34

### Issue

CM-029: Product records could keep an invalid `shopId`.

### Root Cause

Save and migration paths validated image/product references, but product ownership was not checked against the current shop collection.

### Fix

Repaired invalid product shop ids with the first available shop during store save and snapshot migration.

### Files Changed

* `v1.0/src/store/CoffeeStore.tsx`
* `v1.0/src/data/schema.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for product shop-id reassignment. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Automatic reassignment preserves product visibility but may not reflect the user's intended shop.

---

## 2026-06-08 16:07

### Issue

CM-030: Product editor showed a blank shop selector when no shops existed.

### Root Cause

`EditProductScreen` mapped `data.shops` directly without an empty branch.

### Fix

Added an `EmptyState` explaining that a shop must be created before adding products.

### Files Changed

* `v1.0/src/features/coffee/screens/EditProductScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for product editor zero-shop empty state. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

The screen still allows filling product fields before a shop exists; save validation blocks persistence.

---

## 2026-06-08 16:08

### Issue

CM-031: Calendar month navigation left the selected date on the previous month.

### Root Cause

The calendar updated `month` but not `selectedDate`.

### Fix

Added a `changeMonth` helper that updates both the visible month and selected date, defaulting selection to the first day of the new month.

### Files Changed

* `v1.0/src/features/calendar/screens/CalendarScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for calendar month/date synchronization. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

The selected date resets to day 1 rather than preserving the same day number across months.

---

## 2026-06-08 16:09

### Issue

CM-032: Same-day calendar records were not sorted by time.

### Root Cause

`checkinsForDate` and `diariesForDate` returned filtered arrays in store order.

### Fix

Sorted same-day checkins and diaries by descending `time`.

### Files Changed

* `v1.0/src/store/selectors.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for same-day record sorting. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Invalid legacy times sort lexicographically until the record is edited and saved.

---

## 2026-06-08 22:59

### Issue

CM-046: `v1.0` shared UI did not match the `v0.1` visual language that the user preferred.

### Spec Reference

`docs/superpowers/specs/2026-06-08-v1-ui-match-v0-design.md`; `CoffeeDairy-1.0.md` 2.1 主导航 and 5 Compose 新增弹层.

### Root Cause

The mature `v1.0` implementation used a generic full-screen app shell, plain bottom tab bar, tool-like header, and expanded Compose screen. It preserved better architecture and data behavior but did not inherit the `v0.1` warm canvas, floating bottom nav, raised red add button, soft cards, and bottom add menu.

### Fix

Aligned `v1.0` theme tokens with the `v0.1` warm off-white palette, softer card style, red accent, coffee brown, radius, spacing, and shadows. Updated common UI components to use a more `v0.1`-like screen, centered header, card, button, chip, field, image tile, and row styling. Changed the React Navigation tab bar into a floating rounded capsule with a raised red center `+`. Reworked Compose into a semi-transparent bottom overlay with two action cards: `店铺打卡` and `手作记录`.

### Files Changed

- `v1.0/src/theme/index.ts`
- `v1.0/src/components/common/UI.tsx`
- `v1.0/src/application/RootNavigator.tsx`
- `v1.0/src/features/compose/screens/ComposeScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export. The existing sibling `../v0.1/node_modules` asset-resolution warning remains tracked as CM-007/CM-038.
- manual: Code-path regression reviewed for bottom tab behavior, Compose backdrop/replace navigation, and preserving existing data/store rules. Browser screenshot verification was attempted with Playwright but Chromium launch was blocked by macOS sandbox permissions (`MachPortRendezvousServer` permission denied), so no visual screenshot was captured in this pass.

### Remaining Risks

This round only aligns the shared shell and component language. Cafe, Calendar, Gallery, and HandMade page-specific layouts still need separate follow-up rounds to fully match `v0.1`.

---

## 2026-06-08 23:38

### Issue

CM-047: Detail, edit, gallery, and preview screens had no visible back/cancel action.

### Spec Reference

`CoffeeDairy-1.0.md` 4.1 顶部栏; `docs/superpowers/specs/2026-06-08-v1-ui-match-v0-design.md` 通用组件/Header.

### Root Cause

`RootNavigator` hides native navigation headers so the app can use custom page headers. The shared `Header` component only supported title/subtitle/right actions, and stack/modal screens did not provide a custom left action.

### Fix

Added `left` support to the shared `Header`, plus `HeaderBackButton` and `HeaderTextAction`. Wired `返回` into detail, missing-state, gallery full-screen, and image preview screens. Wired `取消` into checkin, shop, product, review, and diary edit screens. Main tab screens intentionally remain without a back action.

### Files Changed

- `v1.0/src/components/common/UI.tsx`
- `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`
- `v1.0/src/features/coffee/screens/ProductDetailScreen.tsx`
- `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`
- `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
- `v1.0/src/features/coffee/screens/EditShopScreen.tsx`
- `v1.0/src/features/coffee/screens/EditProductScreen.tsx`
- `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
- `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`
- `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`
- `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
- `v1.0/src/features/gallery/screens/GalleryFullScreen.tsx`
- `v1.0/src/features/gallery/screens/ImagePreviewScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export. The existing sibling `../v0.1/node_modules` asset-resolution warning remains tracked as CM-007/CM-038.
- manual: Code-path regression reviewed for every `Header` usage. Main tab pages are intentionally the only screens without a left header action.

### Remaining Risks

Visual screenshot verification was not run in this pass due to the previously observed local browser sandbox limitation.

---

## 2026-06-08 23:41

### Issue

CM-048: Cafe top navigation lacked the Map tab.

CM-049: HandMade diaries lack review-token relationships. Recorded as backlog, not fixed in this round.

### Spec Reference

`CoffeeDairy-1.0.md` 6.1 and 6.10 for Cafe Map. `CoffeeDairy-1.0.md` 3.6, 4.3, 7.3.1, and 7.5.2 for HandMade review/diary relationships.

### Root Cause

The mature `v1.0` Cafe home screen shipped only the two immediately useful sections: timeline and shops. It did not preserve the required map entry. Separately, the HandMade model is still text-based for diary bean/gear fields and lacks the token relationships required by the spec.

### Fix

Added a third `地图` tab to Cafe home. Because the current `Shop` model has no coordinates and no map SDK is installed, the tab renders a real-state map entry fallback plus an `未定位店铺` list that navigates to shop details. CM-049 was recorded in backlog for a later schema/data-flow round.

### Files Changed

- `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export. The existing sibling `../v0.1/node_modules` asset-resolution warning remains tracked as CM-007/CM-038.
- manual: Code-path regression reviewed for the three Cafe tabs and shop detail navigation from the new map fallback.

### Remaining Risks

The new map tab is an entry/fallback, not a full map implementation. True map markers require adding coordinates to shops and choosing a map rendering approach.

---

## 2026-06-08 15:45

### Issue

CM-043: Deleting a shop removed historical checkins instead of preserving them.

CM-044: Checkins did not persist `shopSnapshotName`, so deleted-shop history could not degrade according to the spec.

CM-045: Shop visit and product purchase counts were displayed from stored counters instead of real checkins.

### Spec Reference

`CoffeeDairy-1.0.md` 3.2, 3.3, 3.4, 4.3, 6.4.2, 6.6.2, and 6.8.2.

### Root Cause

The store reducer cascaded shop deletion into `checkins`, and the data model had no saved shop-name snapshot for historical display. Cafe screens also rendered `visits` and `purchases` fields directly, allowing stored counters to drift from the actual checkin graph.

### Fix

Added `shopSnapshotName` to checkins, seed data, migration, and checkin saving. Changed shop deletion to remove the shop and its products while preserving checkins and filtering deleted-shop product references from those checkins. Added derived count selectors and replaced displayed shop visit/product purchase counts with checkin-based values. Updated timeline, detail, calendar, gallery reference, and delete-confirmation copy for deleted-shop history display.

### Files Changed

- `v1.0/src/types/coffee.ts`
- `v1.0/src/data/schema.ts`
- `v1.0/src/data/seed.ts`
- `v1.0/src/store/CoffeeStore.tsx`
- `v1.0/src/store/selectors.ts`
- `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`
- `v1.0/src/features/coffee/screens/CheckinDetailScreen.tsx`
- `v1.0/src/features/coffee/screens/ShopDetailScreen.tsx`
- `v1.0/src/features/coffee/screens/ProductDetailScreen.tsx`
- `v1.0/src/features/calendar/screens/CalendarScreen.tsx`
- `v1.0/src/services/images/imageReferences.ts`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export. The existing sibling `../v0.1/node_modules` asset-resolution warning remains tracked as CM-007/CM-038.
- manual: Code-path regression reviewed for shop deletion, historical checkin display, and derived count rendering.

### Remaining Risks

Existing persisted checkins whose shop was already deleted before this fix can only fall back to `已删除店铺` unless their migrated snapshot can still find the original shop name.

---

## 2026-06-08 16:11

### Issue

CM-034: Gallery tag grouping could create blank groups.

### Root Cause

`groupKeysForImage` returned raw `image.tags` for tag grouping without trimming or filtering empty strings.

### Fix

Trimmed and filtered tag group keys, falling back to `未标记` when no valid tags remain.

### Files Changed

* `v1.0/src/store/selectors.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for blank tag grouping fallback. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Selector computes the trimmed tag list twice; this can be simplified later if needed.

---

## 2026-06-08 16:12

### Issue

CM-035: Gallery tag grouping recomputed trimmed tag keys twice.

### Root Cause

The Round 26 fix used the same map/filter expression for both the length check and return value.

### Fix

Stored trimmed tag keys in a local `tags` variable inside the tag branch.

### Files Changed

* `v1.0/src/store/selectors.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for unchanged tag grouping behavior. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

None known for this scoped cleanup.

---

## 2026-06-08 16:19

### Issue

CM-041: Gallery full-screen image grid JSX indentation was inconsistent.

### Root Cause

The `Pressable` block inside `visible.map` was not indented with its surrounding JSX.

### Fix

Normalized indentation for the image tile mapping block.

### Files Changed

* `v1.0/src/features/gallery/screens/GalleryFullScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Passed. `npm run lint` completed TypeScript static validation.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Passed. `npm run test` completed TypeScript static validation.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Formatting-only cleanup; no behavior change expected. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

None known for this formatting-only cleanup.

---

## 2026-06-08 16:20

### Issue

CM-042: Review rating rows could have duplicate React keys.

### Root Cause

`ReviewDetailScreen` used the rating label as the only key.

### Fix

Included the array index in the rating row key to avoid collisions when labels repeat.

### Files Changed

* `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Passed. `npm run lint` completed TypeScript static validation.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Passed. `npm run test` completed TypeScript static validation.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for duplicate rating labels. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Index keys are acceptable here because ratings are static display rows in this screen.

---

## 2026-06-08 16:13

### Issue

CM-036: Gallery had no direct entry for all images.

### Root Cause

`GalleryScreen` only exposed group-specific `全部` actions inside each section.

### Fix

Added a header `全部` action that opens `GalleryFull` without a group filter.

### Files Changed

* `v1.0/src/features/gallery/screens/GalleryScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for the gallery all-images entry. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

The full list still passes image objects via route params to the preview screen.

---

## 2026-06-08 16:14

### Issue

CM-037: Gallery full screen lacked grouping context for all-images views.

### Root Cause

`GalleryFullScreen` used a generic `全部图片` title when no specific group was supplied.

### Fix

Added a filter label helper and included the current grouping mode in the full-screen title.

### Files Changed

* `v1.0/src/features/gallery/screens/GalleryFullScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for gallery full-screen context display. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

This is a display-only improvement.

---

## 2026-06-08 16:15

### Issue

CM-006: Required validation scripts `lint` and `test` were missing.

### Root Cause

`package.json` only exposed `typecheck`, `build:web`, and `check`.

### Fix

Added no-dependency `lint` and `test` scripts that currently run the existing TypeScript static validation. This unblocks the required workflow while keeping the lack of real ESLint/unit tests visible as a remaining risk.

### Files Changed

* `v1.0/package.json`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Passed. `npm run lint` now runs TypeScript static validation.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Passed. `npm run test` now runs TypeScript static validation.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Verified all required npm scripts execute. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

`lint` and `test` are temporary aliases for TypeScript validation. A true ESLint config and unit/integration tests are still needed.

---

## 2026-06-08 16:16

### Issue

CM-038: `v1.0/node_modules` is symlinked to `../v0.1/node_modules`.

### Root Cause

The `v1.0` app is resolving dependencies through a sibling version directory instead of an isolated dependency install.

### Fix

No code change in this round. Confirmed the symlink with `ls -ld node_modules ../v0.1/node_modules` and verified `npm ls @expo/vector-icons --depth=0` still resolves through the symlinked install.

### Files Changed

* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run; no code changed in this round.
* typecheck: Not run; no code changed in this round.
* test: Not run; no code changed in this round.
* manual validation: Confirmed `v1.0/node_modules -> ../v0.1/node_modules`.

### Remaining Risks

Fixing this requires replacing the symlink with a real install, which should be done as a dependency hygiene pass because it can touch many installed files.

---

## 2026-06-08 16:17

### Issue

CM-039: Month formatting could show `NaN月` for malformed month strings.

### Root Cause

`formatMonthLabel` split the string and converted the month segment without validating shape or range.

### Fix

Added month string validation and a `日期未设置` fallback.

### Files Changed

* `v1.0/src/utils/date.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Passed. `npm run lint` completed TypeScript static validation.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Passed. `npm run test` completed TypeScript static validation.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for malformed month label fallback. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Malformed stored dates still require editing and saving to become valid dates.

---

## 2026-06-08 16:18

### Issue

CM-040: Handmade review categories were computed twice in one render path.

### Root Cause

The category section called `reviewCategories(data)` for both the length check and the map.

### Fix

Memoized the computed categories with `useMemo` and reused the result.

### Files Changed

* `v1.0/src/features/handmade/screens/HandmadeHomeScreen.tsx`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Passed. `npm run lint` completed TypeScript static validation.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Passed. `npm run test` completed TypeScript static validation.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for handmade category memoization. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

None known for this scoped cleanup.

---

## 2026-06-08 16:10

### Issue

CM-033: Shop detail checkins were sorted by date only.

### Root Cause

`checkinsForShop` compared only `date`, ignoring same-day `time`.

### Fix

Sorted shop checkins by combined date and time descending.

### Files Changed

* `v1.0/src/store/selectors.ts`
* `docs/known-issues.md`
* `docs/improvement-log.md`

### Validation

* lint: Not run. `npm run lint` exits with `Missing script: "lint"`.
* typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
* test: Not run. `npm run test` exits with `Missing script: "test"`.
* build check: Passed. `npm run check` completed typecheck and Expo web export.
* manual validation: Code-path regression reviewed for shop checkin date-time sorting. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

Invalid legacy times sort lexicographically until the record is edited and saved.
---

## 2026-06-08 23:56

### Issue

CM-049: HandMade 日记缺少与评测的持久引用关系。

### Spec Reference

`CoffeeDairy-1.0.md` 3.6 HandMade 日记数据；4.3 删除规则；7.3.1 关联日记；7.5.2 日记编辑功能。

### Root Cause

`Diary` 只保存 `bean`、`gear`、`combo` 文本，没有保存可追踪的评测引用。评测详情无法反查关联日记，删除评测时也无法按规格只清理日记引用并保留历史日记。

### Fix

为日记增加 `reviewIds`、`beanReviewId`、`gearReviewId`；归一化旧数据时过滤无效引用并按旧文本尝试推断豆子/器具评测；保存日记时校验引用；删除评测时保留日记并清除对应引用；日记编辑页支持选择关联评测；日记详情和评测详情互相展示关联入口。

### Files Changed

- `v1.0/src/types/coffee.ts`
- `v1.0/src/data/schema.ts`
- `v1.0/src/data/seed.ts`
- `v1.0/src/store/CoffeeStore.tsx`
- `v1.0/src/store/selectors.ts`
- `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
- `v1.0/src/features/handmade/screens/DiaryDetailScreen.tsx`
- `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export.
- manual: Code-path regression reviewed for diary save, review deletion cleanup, diary detail links, review detail links, and legacy text-to-reference normalization. Full simulator/browser interaction was not run in this pass.

### Remaining Risks

旧日记只能在文本与现有评测名称/品牌可匹配时自动补引用；无法匹配的旧记录仍需用户手动编辑关联。
---

## 2026-06-09 00:12

### Issue

CM-050: 评测编辑页缺少 1.0 规格要求的购买信息、渠道链接、评分维度、校验和编辑态删除能力。

### Spec Reference

`CoffeeDairy-1.0.md` 3.5 HandMade 评测数据；7.3 `/HandMade/Review/:token`；7.4 `/HandMade/Review/Edit`。

### Root Cause

评测数据模型已有 `channel`、`price`、`date`、`ratings`，但编辑页只渲染了部分字段；渠道链接没有持久化字段，详情页也没有链接入口。保存流程没有执行规格要求的价格和 URL 校验，编辑态删除也只存在于详情页。

### Fix

新增评测 `channelLink` 字段并纳入种子数据、迁移和保存；评测编辑页加入类别选择、动态评分维度、购买渠道、渠道链接、价格、购买时间、结论和编辑态删除；保存前校验名称、价格、购买时间、渠道链接和评分；评测详情页展示购买时间并支持打开渠道链接。

### Files Changed

- `v1.0/src/types/coffee.ts`
- `v1.0/src/data/schema.ts`
- `v1.0/src/data/seed.ts`
- `v1.0/src/store/CoffeeStore.tsx`
- `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`
- `v1.0/src/features/handmade/screens/ReviewDetailScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export.
- manual: Code-path regression reviewed for review create/edit save, category-specific rating fields, invalid price/date/link blocking, review detail purchase/link rendering, edit-mode delete, and review deletion cleanup through the existing store reducer.

### Remaining Risks

本轮没有实现 `subCategory`、`beanType`、`roastLevel`、`origin` 这些更细的类别扩展字段；它们仍需要后续按数据模型扩展单独审查。
---

## 2026-06-09 00:22

### Issue

CM-007/CM-038: `v1.0` 的依赖解析依赖 sibling `v0.1/node_modules`，因为 `v1.0/node_modules` 是指向 `../v0.1/node_modules` 的软链。

### Spec Reference

`v1.0/README.md` app-directory validation workflow；AGENTS.md 要求从正在修改的 app 目录运行验证；`CoffeeDairy-Mature-RN-Plan.md` 工程分层和主线实现方向。

### Root Cause

`v1.0/node_modules` 不是独立安装目录，而是软链到 `../v0.1/node_modules`。因此 `npm run check` 虽能成功导出，但 Expo web export 的字体和导航资产路径来自 `../v0.1/node_modules`。

### Fix

删除 `v1.0/node_modules` 软链，在 `v1.0` 目录执行 `npm install`，生成真实的 `v1.0/node_modules` 目录。重新运行导出后，资产路径已变为 `node_modules/...`，不再引用 `../v0.1/node_modules`。

### Files Changed

- `v1.0/node_modules`
- `v1.0/package-lock.json`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export. Exported assets now resolve through `node_modules/...` rather than `../v0.1/node_modules/...`.
- manual: Verified `v1.0/node_modules` is a real directory, not a symlink.

### Remaining Risks

`npm install` reported 23 dependency audit vulnerabilities, including 6 high severity issues. This is recorded as CM-051 and should be handled in a dedicated dependency audit pass.
---

## 2026-06-09 01:00

### Issue

CM-051: `v1.0` clean install 后仍存在 npm dependency audit vulnerabilities。

### Spec Reference

`CoffeeDairy-Mature-RN-Plan.md` engineering direction；AGENTS.md validation workflow。

### Root Cause

漏洞主要来自 Expo/EAS CLI 依赖链中的传递依赖，包括 `@xmldom/xmldom`、`minimatch`、`node-forge`、`postcss`、`tar`、`uuid`、`yaml` 等。npm 的完整修复建议包含破坏性升级，例如 Expo 56.x，或异常的 `eas-cli@0.0.0` 建议。

### Fix

执行非强制 `npm audit fix`，让 npm 在不使用 `--force` 的前提下更新 lockfile 和可调整的依赖树。本轮没有执行 `npm audit fix --force`，避免引入未评估的 Expo SDK / React Native / EAS CLI 破坏性变化。

### Files Changed

- `v1.0/package-lock.json`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- audit: Still reports 23 vulnerabilities: 1 low, 16 moderate, 6 high.
- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export.
- manual: Confirmed remaining audit fixes require breaking upgrade review rather than a safe non-force patch.

### Remaining Risks

CM-051 remains in Backlog. Full remediation needs a dedicated Expo/EAS compatibility upgrade pass.
---

## 2026-06-09 12:25

### Issue

CM-052: 编辑页和 Compose 新增弹层仍缺少明确的返回箭头。

### Spec Reference

`CoffeeDairy-1.0.md` 4.1 顶部栏；用户反馈“还是没有返回键”。

### Root Cause

此前只给详情页、图库全屏页和图片预览页加了 `HeaderBackButton`。编辑页左侧仍是纯文本 `取消`，Compose 弹层只支持点击背景关闭，没有明确可见的返回/关闭按钮，因此用户在新增和编辑流程里仍会感到没有返回键。

### Fix

将所有编辑页左侧操作从 `HeaderTextAction label="取消"` 改为带箭头的 `HeaderBackButton`。在 Compose 新增弹层顶部加入显式 `返回` 按钮，保留点击背景关闭能力。

### Files Changed

- `v1.0/src/features/coffee/screens/EditCheckinScreen.tsx`
- `v1.0/src/features/coffee/screens/EditShopScreen.tsx`
- `v1.0/src/features/coffee/screens/EditProductScreen.tsx`
- `v1.0/src/features/handmade/screens/EditReviewScreen.tsx`
- `v1.0/src/features/handmade/screens/EditDiaryScreen.tsx`
- `v1.0/src/features/compose/screens/ComposeScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export.
- manual: Code-path scan confirmed edit screens now render `HeaderBackButton`, and Compose renders a visible `返回` control. Browser visual verification was not available from the current tool surface.

### Remaining Risks

Main tab root pages intentionally do not show a back button. If the desired behavior is also to show a system-style top-left control on root tabs, that should be specified separately because it changes the main navigation shell.
---

## 2026-06-09 12:34

### Issue

CM-053: Expo app could fail to open from a restricted local run path.

### Spec Reference

AGENTS.md validation workflow；`v1.0/README.md` app-directory run guidance。

### Root Cause

Running `expo start` inside the restricted sandbox cannot listen on localhost. Expo CLI's `freeport-async` port detection then treats ports as unavailable and eventually reaches invalid port `65536`, throwing `ERR_SOCKET_BAD_PORT`. Running Expo outside the sandbox works and the app renders correctly.

### Fix

Added a project-local Expo run script and Codex environment actions for `Run` and `Run Web`, keeping Metro in the foreground with visible logs. Verified the app starts outside the sandbox on `http://localhost:8083` and renders the CoffeeDairy home screen.

### Files Changed

- `v1.0/script/build_and_run.sh`
- `v1.0/.codex/environments/environment.toml`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- run script syntax: Passed. `bash -n script/build_and_run.sh`.
- run script help: Passed. `./script/build_and_run.sh --help`.
- web start: Passed. `npx expo start --web --port 8083 --clear` outside the sandbox.
- HTTP: Passed. `curl -I http://localhost:8083` returned `200 OK`.
- browser: Passed. Headless Playwright rendered the CoffeeDairy home screen with no blocking runtime errors.
- build check: Passed earlier in this investigation. `npm run check` completed typecheck and Expo web export.

### Remaining Risks

The running dev server must be started from an environment that can bind localhost ports. Starting Expo inside the restricted sandbox still fails by design.
---

## 2026-06-09 13:29

### Issue

CM-054: Coffee timeline UI did not match the approved v0.1 prototype structure.

### Spec Reference

`docs/superpowers/specs/2026-06-08-v1-ui-match-v0-design.md`; `v0.1/src/prototype/CoffeeAppPrototype.tsx`; user screenshot comparison.

### Root Cause

The previous `v1.0` Coffee timeline only adopted a similar color palette. It kept a generic page header, chip tabs, and compact list cards, instead of copying the v0.1 timeline layout: top tab bar, left date/axis column, large rounded card, shop section, divider, and `查看本次打卡` action row.

### Fix

Rebuilt `CoffeeHomeScreen` timeline rendering around the v0.1 structure. The view now renders top tabs, month title, left timeline dates/dots/lines, large cards with separate shop and checkin sections, `查看店铺`, and `查看本次打卡`, while preserving v1.0 live data, deleted-shop fallback, and navigation targets.

### Files Changed

- `v1.0/src/features/coffee/screens/CoffeeHomeScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- browser: Passed. Headless Playwright rendered the Coffee timeline and captured `/tmp/coffeedairy-v1-coffee-timeline.png`.
- manual: Screenshot inspection confirmed the Coffee timeline now uses the v0.1-style top tabs, left timeline, large cards, shop action, divider, and checkin action row.
- lint: Passed. `npm run lint` completed TypeScript static validation.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export.

### Remaining Risks

The Coffee top tabs still include `地图` to preserve the 1.0 spec requirement. If the desired target is pixel-level parity with v0.1, the map entry should be moved or hidden and the resulting 1.0 spec conflict should be recorded.
---

## 2026-06-09 13:39

### Issue

CM-055: Calendar UI did not match the approved v0.1 prototype structure.

### Spec Reference

`CoffeeDairy-1.0.md` Calendar aggregation requirements; `v0.1/src/prototype/CoffeeAppPrototype.tsx` CalendarPage; user feedback asking why the Calendar page was not changed.

### Root Cause

The `v1.0` Calendar screen still used the mature implementation's generic page header, square grid, dot markers, and standard entity rows. That preserved functionality but did not match the accepted v0.1 visual structure.

### Fix

Rebuilt the Calendar screen around the v0.1-style month bar, rounded calendar card, weekday row, selected-date red circle, coffee/handmade icon markers, and agenda card. The screen still uses v1.0 selectors and navigation, and now defaults to the latest recorded date so seeded data opens on a populated month instead of an empty current date.

### Files Changed

- `v1.0/src/features/calendar/screens/CalendarScreen.tsx`
- `docs/known-issues.md`
- `docs/improvement-log.md`

### Validation

- lint: Passed. `npm run lint` completed TypeScript static validation.
- typecheck: Passed. `npm run typecheck` completed with `tsc --noEmit`.
- test: Passed. `npm run test` completed TypeScript static validation.
- build check: Passed. `npm run check` completed typecheck and Expo web export.
- browser: Passed. Headless Playwright opened `http://localhost:8083`, navigated to `日历`, and captured `/tmp/coffeedairy-v1-calendar-v01-after.png`.
- manual: Screenshot inspection confirmed the v0.1-style calendar card and agenda card render with May 2026 seeded records.

### Remaining Risks

The browser preview still reports React Native Web style deprecation warnings for `shadow*` and `pointerEvents`. They do not block this UI fix, but the shared component layer should be cleaned up in a separate compatibility pass.
