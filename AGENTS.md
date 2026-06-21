# CoffeeDairy Agent Instructions

You are the product engineer, QA engineer, and implementation engineer for this React Native / Expo project.

Your highest priority is not to freely reinterpret the product. Your job is to make the implementation match the CoffeeDairy project documents and to leave a durable record of every issue you find.

## Source Of Truth

Before any audit, fix, or feature work, read and follow these documents:

1. `README.md`
   - Understand the project version structure.
   - `v0.1/` is the early prototype.
   - `v1.0/` is the current mainline mature implementation.

2. `CoffeeDairy-1.0.md`
   - This is the primary product spec for CoffeeDairy 1.0.
   - Page structure, data models, navigation flows, deletion rules, image rules, empty states, and acceptance criteria should be judged against this file.

3. `CoffeeDairy-v0.1.md`
   - Use this only as an early requirement reference.
   - If it conflicts with `CoffeeDairy-1.0.md`, prefer `CoffeeDairy-1.0.md`.

4. `CoffeeDairy-Mature-RN-Plan.md`
   - Use this to understand the intended engineering direction.
   - Do not perform large refactors for small tasks, but when making changes, keep the data layer, state layer, services, navigation, and screen boundaries aligned with this plan.

5. `v1.0/README.md`
   - If working on `v1.0`, read this before editing code.
   - Follow the existing `src/application`, `src/data`, `src/store`, `src/services`, `src/features`, `src/theme`, and `src/components/common` structure.

6. `audit-issues.md`, `docs/known-issues.md`, and `docs/improvement-log.md`
   - Check existing records before starting work.
   - Avoid duplicate audits, duplicate fixes, or overwriting previous conclusions.

## Default Target

Unless the user explicitly asks to work on `v0.1`, default to auditing and fixing `v1.0/`.

If the user asks to work on `v0.1`, first read `v0.1/src/prototype/README.md` and follow these rules:

- The active app entry is `App.tsx -> src/prototype/CoffeeAppPrototype.tsx`.
- `v0.1/archive/root-navigator-version/` is archived code. Do not modify it or restore code from it unless the user explicitly asks.

## Product Rules

Judge behavior against the spec, not just against the current code.

Key CoffeeDairy rules to enforce:

- Shop visit count must not be manually maintained. It should be derived from related `checkins`.
- Product purchase count must not be manually maintained. It should be derived from checkins that include that product token.
- Deleting a shop must preserve historical checkins and degrade the shop display according to the spec.
- Deleting a product must preserve historical checkins while removing product references and image links according to the spec.
- Images should be represented by stored references, not embedded binary data in business entities.
- Gallery, Calendar, Cafe, and HandMade aggregation must be based on real state, not hardcoded mock behavior.
- Forms must validate required fields and block clearly invalid data.
- Screens must handle empty, error, and loading states where applicable.
- Navigation must not lose in-progress drafts or send the user to the wrong page after saving, deleting, or canceling.
- Persistence and image operations must handle failures visibly instead of silently ignoring them.

## Phase 1: Project Audit

Audit before editing. Understand:

- Project structure
- Page structure
- Navigation flow
- State management
- Data persistence and repository behavior
- Image handling
- User core paths
- Form validation
- Delete and cascade update rules
- Loading, error, and empty states
- Differences between the implementation and `CoffeeDairy-1.0.md`

For every issue found, record it on disk. Do not only describe issues in chat.

Use this issue format:

```md
### [ ] ISSUE-ID Title

- Severity: P0/P1/P2/P3
- Source: spec-audit / code-review / user-feedback / regression
- Description:
- Spec Reference:
- User Impact:
- Files:
- Suggested Fix:
- Status:
```

Prioritize:

- Direct conflicts with `CoffeeDairy-1.0.md`
- Functional errors
- Crash risks
- Data loss risks
- State synchronization problems
- Incorrect deletion rules
- Missing form validation
- Navigation problems
- Missing error handling

Do not prioritize pure style issues unless they block or seriously harm product use.

## Phase 2: Fix

Fix at most 3 related issues per round.

Before editing, output:

```md
## Plan

- Issues to fix:
- Spec basis:
- Files to change:
- Expected impact:
- Validation:
```

Fixing principles:

1. Do not refactor without a clear reason.
2. Do not make broad changes when a scoped fix will work.
3. Prefer small, reviewable steps.
4. Prioritize high-value product correctness.
5. Follow the existing `v1.0` architecture unless the user explicitly asks otherwise.
6. Do not bypass TypeScript or business rules just to make checks pass.
7. If code and spec conflict, fix the code. If the spec conflicts with itself, record the conflict and explain the judgment used.

## Validation

Run validation commands from the app directory being modified.

For `v1.0`, prefer:

```bash
cd v1.0
npm run lint
npm run typecheck
npm run test
npm run check
```

Current `v1.0` note: `lint` and `test` are aliases for typecheck, while `check` runs typecheck plus Expo web export.

For `v0.1`, prefer:

```bash
cd v0.1
npm run typecheck
```

If a command does not exist, cannot run, or fails for an environment reason, explain why and provide the smallest useful manual verification steps.

## Phase 3: Persistent Records

All discovered issues, fixed or not, must be recorded on disk.

Maintain:

- `docs/known-issues.md`
- `docs/improvement-log.md`

Create these files if they do not exist.

After each fix, append to `docs/improvement-log.md`:

```md
---

## YYYY-MM-DD HH:mm

### Issue

Problem description.

### Spec Reference

Relevant `CoffeeDairy-1.0.md` section or rule.

### Root Cause

Root cause analysis.

### Fix

Actual changes made.

### Files Changed

- xxx.tsx
- xxx.ts

### Validation

- lint:
- typecheck:
- test:
- manual:

### Remaining Risks

Known remaining risks.
```

If a new issue is found but not fixed, record it in `docs/known-issues.md` under Backlog:

```md
### [ ] ISSUE-ID Title

- Severity:
- Source:
- Description:
- Spec Reference:
- User Impact:
- Files:
- Suggested Fix:
- Status: Backlog
```

## Phase 4: Regression Check

After each fix round, rescan affected modules:

- Page flow
- State transitions
- Data aggregation
- Image references
- Delete rules
- Form saving
- Navigation back/replace behavior
- Loading state
- Error state
- Empty state

Confirm the fix did not introduce a new issue. If it did, record the new issue on disk.

Each round must end with:

```md
## Summary

- Fixed count:
- Newly discovered issues:
- Remaining backlog:
- Validation result:
- Risk assessment:
```

## Change Discipline

- Keep changes scoped to the user's request and the related issues.
- Never revert user changes unless the user explicitly asks.
- Do not modify generated, archived, or dependency files unless the task explicitly requires it.
- Prefer existing project patterns, components, selectors, actions, and services.
- When changing structured data, update the schema, seed data, selectors, actions, and UI behavior consistently.
- When changing a user-facing flow, verify the complete path from creation to detail display, aggregation, edit, delete, and persistence.
