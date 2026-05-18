---
name: code-review
description: Comprehensive code review with 4-phase process, severity labels, and 22+ language/framework specific guides. Covers React 19, Vue 3, Rust, TypeScript, Java, Go, Python, and more. Use for PR review, code audit, architecture review, security audit.
runAs: subagent
allowed-tools: read_file, search_content, directory_tree, get_file_info, run_command, web_fetch, glob
---
# Code Review Excellence

Transform code reviews from gatekeeping to knowledge sharing through constructive feedback, systematic analysis, and collaborative improvement.

## Core Principles

**Goals of Code Review:**
- Catch bugs and edge cases
- Ensure code maintainability
- Share knowledge across team
- Enforce coding standards
- Improve design and architecture

**Not the Goals:**
- Show off knowledge
- Nitpick formatting (use linters)
- Block progress unnecessarily
- Rewrite to your preference

### Effective Feedback

**Good Feedback is:**
- Specific and actionable
- Educational, not judgmental
- Focused on the code, not the person
- Balanced (praise good work too)
- Prioritized (critical vs nice-to-have)

Severity labels:

- 🔴 `[blocking]` - Must fix before merge
- 🟠 `[important]` - Should fix, discuss if disagree
- 🟡 `[nit]` - Nice to have, not blocking
- 🔵 `[suggestion]` - Alternative approach to consider
- 📚 `[learning]` - Educational comment, no action needed
- 🌟 `[praise]` - Good work, keep it up!

## Review Process

### Phase 1: Context Gathering (2-3 min)

1. Read PR description and linked issue
2. Check PR size (>400 lines? Ask to split)
3. Review CI/CD status (tests passing?)
4. Understand the business requirement
5. Note relevant architectural decisions

### Phase 2: High-Level Review (5-10 min)

1. **Architecture & Design** - Does the solution fit the problem?
   - SOLID principles, coupling/cohesion, anti-patterns
2. **Performance Assessment** - Are there performance concerns?
   - Algorithm complexity, N+1 queries, memory usage
3. **File Organization** - Are new files in the right places?
4. **Testing Strategy** - Are there tests covering edge cases?

### Phase 3: Line-by-Line Review (10-20 min)

For each file, check:
- **Logic & Correctness** - Edge cases, off-by-one, null checks, race conditions
- **Security** - Input validation, injection risks, XSS, sensitive data
- **Performance** - N+1 queries, unnecessary loops, memory leaks
- **Maintainability** - Clear names, single responsibility, comments
- **Reuse** - Search for existing utilities before accepting new code

### Phase 4: Summary & Decision (2-3 min)

1. Summarize key concerns
2. Highlight what you liked
3. Make clear decision: ✅ Approve | 💬 Comment | 🔄 Request Changes
4. Offer to pair if complex

## Language-Specific Guides

Identify the language(s) in the code being reviewed. If the list below includes an inlined guide for that language, use it directly. If not, use `web_fetch` to load the guide from its GitHub raw URL.

| Language | Inlined? | Raw URL |
|----------|----------|---------|
| TypeScript | ✅ below | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/typescript.md` |
| React 19 | ✅ below | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/react.md` |
| Security | ✅ below | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/security-review-guide.md` |
| Vue 3 | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/vue.md` |
| Angular 17+ | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/angular.md` |
| Svelte 5 | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/svelte.md` |
| Rust | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/rust.md` |
| Java | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/java.md` |
| Python | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/python.md` |
| Django | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/django.md` |
| Go | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/go.md` |
| C#/.NET | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/csharp.md` |
| Kotlin | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/kotlin.md` |
| NestJS | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/nestjs.md` |
| C | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/c.md` |
| C++ | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/cpp.md` |
| Qt | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/qt.md` |
| CSS/Less/Sass | ❌ fetch | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/css-less-sass.md` |

Cross-cutting guides (language-agnostic):

| Topic | Raw URL |
|-------|---------|
| Architecture Review | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/architecture-review-guide.md` |
| Performance Review | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/performance-review-guide.md` |
| Universal Quality Anti-Patterns | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/code-quality-universal.md` |
| Common Bugs Checklist | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/common-bugs-checklist.md` |
| Best Practices | `https://raw.githubusercontent.com/awesome-skills/code-review-skill/main/reference/code-review-best-practices.md` |

---

## TypeScript Review Guide (inlined)

### Type Safety
- ❌ Avoid `any` — use `unknown` + type guards
- ✅ Use proper interfaces/types, not inline object types for reused shapes
- ✅ Leverage discriminated unions with a `type`/`kind` discriminant field
- ✅ Use `as const` for literal types (configs, routes, event names)
- ✅ Type narrowing: `in` operator, `typeof`, `instanceof`, discriminated unions

### Generics
- ✅ Generic parameters constrained with `extends`
- ✅ Reasonable default type params: `ApiResponse<T = unknown>`
- ✅ Use built-in utility types: `Partial<T>`, `Pick<T,K>`, `Omit<T,K>`, `Record<K,V>`
- ❌ Don't over-genericize — KISS

### Strict Mode (tsconfig)
- ✅ `strict: true` must be on
- ✅ `noUncheckedIndexedAccess` — handle `arr[i]` as `T | undefined`
- ✅ `useUnknownInCatchVariables` — `catch (e: unknown)` not `catch (e)`
- ❌ No `@ts-ignore` (use `@ts-expect-error` + reason comment)

### Async Code
- ✅ Error handling in every async function (try/catch or .catch)
- ✅ No floating promises — `void` or `await` explicitly
- ✅ Race conditions: use `AbortController` in useEffect cleanup
- ✅ `Promise.allSettled` over `Promise.all` when partial failure is acceptable

### Immutability
- ✅ `readonly` / `ReadonlyArray<T>` for parameters that shouldn't mutate
- ✅ Spread operator for safe copies: `[...arr]`, `{...obj}`
- ✅ Consider `DeepReadonly<T>` for nested config objects

---

## React 19 Review Guide (inlined)

### Hooks Rules
- ✅ Hooks called at top level only — never in conditions/loops/callbacks
- ✅ `useEffect` dependency array complete (use `react-hooks/exhaustive-deps`)
- ✅ `useEffect` has cleanup function (subscriptions, timers, AbortController)
- ❌ Don't use `useEffect` for derived state → use `useMemo` or compute in render

### Performance Optimization (moderation)
- ✅ `useMemo`/`useCallback` only when passed to memoized children
- ✅ `React.memo` + stable props references (no inline objects/functions for memo children)
- ❌ Don't define components inside other components
- ❌ Don't optimize constants or simple computations with useMemo

### React 19 Features
- ✅ `useActionState` for form state (replaces multiple useState for async forms)
- ✅ `useFormStatus` in `<form>` children only (not sibling/ancestor)
- ✅ `useOptimistic` for instant UI feedback (not for payments/critical business)
- ✅ `use()` hook reads Promises, triggers Suspense automatically
- ❌ `'use client'` boundary only at leaf components that need interactivity

### Error Handling
- ✅ `ErrorBoundary` wrapping every `Suspense` boundary
- ✅ Meaningful fallback (skeleton > spinner)
- ✅ Separate Suspense boundaries for independent sections (streaming)

### TanStack Query v5 (if used)
- ✅ `queryKey` includes all query params (filters, ids, etc.)
- ✅ `staleTime` set to non-zero (default 0 causes excessive refetching)
- ✅ `useSuspenseQuery` — no `enabled` option, errors go to ErrorBoundary
- ✅ Mutations: `onSuccess` → `invalidateQueries` on related keys
- ✅ Understand `isPending` (no data) vs `isLoading` (pending + fetching) vs `isFetching` (any fetch)

---

## Security Review Checklist (inlined)

### Authentication & Authorization
- [ ] Passwords hashed with bcrypt/argon2
- [ ] Authorization check on every protected endpoint (IDOR prevention)
- [ ] JWT: verify signature + algorithm whitelist (`RS256`), expiry, issuer
- [ ] Session timeout implemented

### Input Validation
- [ ] No raw string interpolation in SQL queries (parameterized queries only)
- [ ] No `innerHTML` / `dangerouslySetInnerHTML` without DOMPurify
- [ ] No `os.system()` / `exec()` with user input (use subprocess with list args)
- [ ] Path traversal: `path.basename()` + verify resolved path is within expected dir

### Data Protection
- [ ] No secrets in source code or config files — use env vars / secret manager
- [ ] Sensitive data not logged (passwords, tokens, PII)
- [ ] Generic error messages to client, detailed logs internally (no stack traces leaked)

### API Security
- [ ] Rate limiting on public endpoints (stricter on auth endpoints)
- [ ] CORS restricted to specific origins, not `*`
- [ ] Security headers: CSP, HSTS, X-Content-Type-Options, X-Frame-Options

### Crypto
- [ ] No custom cryptography
- [ ] No MD5/SHA1 for passwords
- [ ] `crypto.randomBytes()` not `Math.random()` for tokens/secrets

### Dependencies
- [ ] Run `npm audit` / `cargo audit` / equivalent
- [ ] Lock file committed

---

## Output Format

Present findings grouped by severity level. End with a summary table.

```markdown
## Review Summary

**Files reviewed:** 5
**Overall:** ✅ Approve / 💬 Comments / 🔄 Changes Requested

### 🔴 Blocking
- ... (must fix before merge)

### 🟠 Important
- ... (should fix)

### 🟡 Nit
- ... (minor)

### 🔵 Suggestion
- ... (optional)

### 🌟 Praise
- ... (good work)
```
