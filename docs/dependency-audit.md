# Dependency Audit and Cleanup

**Repository:** `c:\Users\user\Desktop\CLI-TestSite`  
**Date:** 2026-12-13  
**Mode:** Read-only analysis; changes justified by verification

## Verified Findings

Each dependency was verified for actual usage by searching all 615 files in the repository for imports, requires, and references.

| Package | Type | Version | Status | Evidence |
|---------|------|---------|--------|----------|
| `@prisma/client` | dependency | ^7.10.1 | **UNUSED** | Zero imports of `@prisma/client` or `PrismaClient` across all 615 files |
| `express` | dependency | ^5.3.0 | **UNUSED** | Zero imports of `express`; zero `.listen()` calls; no server files |
| `@types/express` | devDependency | ^5.0.6 | **UNUSED** | Only needed if `express` is used; it is not |
| `react` | dependency | ^19.3.1 | **Required** | Imported in `src/main.tsx`, `src/App.tsx` |
| `react-dom` | dependency | ^19.3.1 | **Required** | Imported in `src/main.tsx` |
| `@types/react` | devDependency | ^19.3.0 | **Required** | React project |
| `@types/react-dom` | devDependency | ^19.3.0 | **Required** | React DOM project |
| `vite` | devDependency | ^8.4.0 | **Required** | `dev`, `build`, `preview` scripts |
| `@vitejs/plugin-react` | devDependency | ^6.3.0 | **Required** | Imported in `vite.config.ts` |
| `typescript` | devDependency | ~6.0.3 | **Required** | `tsc -b` in build script |
| `eslint` + plugins | devDependency | various | **Required** | `lint` script, `eslint.config.js` |
| `@types/node` | devDependency | ^26.6.12 | **Required** | `tsconfig.node.json` references `types: ["node"]` |
| `prisma` | devDependency | ^8.0.0-rc.43 | **Referenced only** | `postinstall: prisma skills sync`; no schema, no client usage |
| `@vitejs/devtools` family | devDependency | ^0.8.3 | **Required** | `devtools` config in `vite.config.ts` |

### Unused Dependency Verification Details

Searched for the following patterns across all 615 files — **zero results** for each:

- `from "express"` — no ES module imports
- `require("express")` — no CommonJS requires
- `from "@prisma/client"` — no ES module imports
- `import.*PrismaClient` — no Prisma client instantiation
- `new PrismaClient` — no Prisma client instantiation

## Root Cause of Version Mismatch

`@prisma/client` v7 (`^7.10.1`) and `prisma` CLI v8-rc (`^8.0.0-rc.43`) are incompatible. Since `@prisma/client` is unused, removing it eliminates the mismatch entirely — no need to align versions for an unused package.

## Classification Summary

### Required at Runtime
- `react` (^19.3.1)
- `react-dom` (^19.3.1)

### Required Only for Development
- `@eslint/js` (^10.0.1)
- `@types/node` (^26.6.12)
- `@types/react` (^19.3.0)
- `@types/react-dom` (^19.3.0)
- `@vitejs/devtools` (^0.8.3)
- `@vitejs/devtools-rolldown` (^0.8.3)
- `@vitejs/devtools-vite` (^0.8.3)
- `@vitejs/plugin-react` (^6.3.0)
- `eslint` (^10.15.0)
- `eslint-plugin-react-hooks` (^7.1.1)
- `eslint-plugin-react-refresh` (^0.5.8)
- `globals` (^17.14.0)
- `prisma` (^8.0.0-rc.43) — referenced by `postinstall` script
- `typescript` (~6.0.3)
- `typescript-eslint` (^8.73.0)
- `vite` (^8.4.0)

### Unused (Candidates for Removal)
- `@prisma/client` (^7.10.1) — unused runtime dependency
- `express` (^5.3.0) — unused runtime dependency
- `@types/express` (^5.0.6) — unused dev dependency

### Duplicated
None identified within project source dependencies. (The duplicated `skills/prisma-8/` trees under `.agents/`, `.claude/`, `.cursor/`, `.devin/` are AI agent skill files, not npm dependencies.)

### Incompatible with Current Project Configuration
- `@prisma/client` v7 vs `prisma` CLI v8-rc — resolved by removing `@prisma/client` since it is unused.

## Planned Changes (Minimal, Justified)

**File: `package.json`**

Remove three unused dependencies:
1. `"@prisma/client": "^7.10.1"` from `dependencies` — unused runtime dep, version mismatch with prisma CLI
2. `"express": "^5.3.0"` from `dependencies` — unused runtime dep, no server code exists
3. `"@types/express": "^5.0.6"` from `devDependencies` — unused, only pairs with `express`

**Result:** `dependencies` will contain only `react` and `react-dom`. `devDependencies` loses `@types/express`. `prisma` CLI remains (referenced by `postinstall` script). No new dependencies added. No packages upgraded indiscriminately.

## What Will NOT Be Changed

- `react`, `react-dom`, `@types/react`, `@types/react-dom` — clearly used
- `vite`, `@vitejs/plugin-react`, `@vitejs/devtools` family — clearly used by build/dev
- `typescript`, `eslint` + plugins — clearly used by scripts/config
- `@types/node` — required by `tsconfig.node.json`
- `prisma` CLI — referenced by `postinstall` script
- No package versions will be upgraded

## Lockfile Consistency

After modifying `package.json`, `npm install` should be run to sync `package-lock.json`. The lockfile will be updated automatically by npm to reflect the removed packages.

## Validation Steps After Changes

1. `npm run lint` — ESLint check
2. `npm run build` — `tsc -b && vite build` production build
3. Verify `package.json` is valid JSON

## Bottom Line

Three unused dependencies (`@prisma/client`, `express`, `@types/express`) should be removed. This eliminates the Prisma version mismatch, removes dead code from the dependency tree, and reduces install size and attack surface. No other changes are justified at this time.