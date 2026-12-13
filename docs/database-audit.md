# Database Architecture Audit

**Repository:** `c:\Users\user\Desktop\CLI-TestSite`  
**Date:** 2026-12-13  
**Mode:** Read-only

## Executive Summary

**The project has no database layer whatsoever.** There is no Prisma schema, no database configuration, no migrations, no datasource definition, no entity models, and no database client code anywhere in the application source. All references to Prisma schema/datasource/migration concepts found in the repository reside exclusively in third-party skill documentation under `.agents/`, `.claude/`, `.cursor/`, and `.devin/` — not in project application code.

`prisma/schema.prisma` does not exist. `prisma/migrations/` does not exist. No `.db`, `.sqlite`, or `.sql` files exist. The `prisma.config.ts` file present at root contains only AI-agent skill configuration and declares no ORM, contract, database connection, or migration settings.

Consequently, the database **does not and cannot** support persistent browsing history, bookmarks, browser sessions, tabs, or user settings. Every database-related requirement is missing.

## File Inventory (Project-Level)

| Path | Exists? | Content / Role |
|------|---------|----------------|
| `prisma/schema.prisma` | **No** | No Prisma schema file exists anywhere in the project source tree |
| `prisma/migrations/` | **No** | No migrations directory exists |
| `prisma.config.ts` | **Yes** | Contains only `definePrismaConfig({ skills: { agents: [...] } })` — no `orm`, `contract`, `db`, or `migrations` sections |
| `src/db.ts` / `src/database.ts` | **No** | No database client or ORM wiring file |
| `.env` / `.env.example` | **No** | No environment variable files; no `DATABASE_URL` is defined |
| `*.db`, `*.sqlite`, `*.sql` | **No** | No database files of any kind |

All matches for `schema.prisma`, `datasource`, `generator client`, `model`, `migrations`, `DATABASE_URL`, `postgres`, `sqlite`, `mysql` returned by code search are confined to `node_modules/` and the AI skill documentation directories (`.agents/`, `.claude/`, `.cursor/`, `.devin/`).

## Findings by Category

### 1. Entity Relationships

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|
| **No entity models exist.** There are zero `model` definitions in any project schema. | Critical | `prisma/schema.prisma` (missing) | Define core entities for a browser: `User`, `Bookmark`, `HistoryEntry`, `BrowserSession`, `Tab`, `UserSetting`. Establish relations (e.g., `User` → `Bookmark` one-to-many, `User` → `HistoryEntry` one-to-many, `BrowserSession` → `Tab` one-to-many). |

### 2. Primary and Foreign Keys

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|

## What Is Missing (Comprehensive List)

| Category | Missing Item | File Reference |
|----------|-------------|----------------|
| Schema | `prisma/schema.prisma` with `datasource`, `generator`, and `model` blocks | (absent) |
| Datasource | Database provider declaration (`postgresql`, `sqlite`, `mysql`, `mongodb`) | (absent) |
| Generator | `generator client { provider = "prisma-client-js" }` | (absent) |
| Models | `User`, `Bookmark`, `HistoryEntry`, `BrowserSession`, `Tab`, `UserSetting` | (absent) |
| Relations | `@relation` declarations between user-owned entities | (absent) |
| Keys | `@id`, `@unique`, foreign key `fields`/`references` | (absent) |
| Indexes | `@@index`, `@@unique` composite constraints | (absent) |
| Cascades | `onDelete`, `onUpdate` on relations | (absent) |
| Migrations | `prisma/migrations/` folder with baseline + subsequent migration SQL | (absent) |
| Env | `.env`, `.env.example` with `DATABASE_URL` | (absent) |
| Client | `src/db.ts` or equivalent Prisma client instantiation | (absent) |
| Config | `prisma.config.ts` with `orm`, `contract`, `db`, `migrations` sections | `prisma.config.ts` (incomplete) |
| Gitignore | `.env` and `.env.local` entries | `.gitignore` (missing rule) |

## Recommended Fixes (Priority Order)

### P1 — Critical (blocking any database functionality)

1. **Create `prisma/schema.prisma`** with a `datasource` block (provider of choice), a `generator client` block, and entity models for `User`, `Bookmark`, `HistoryEntry`, `BrowserSession`, `Tab`, and `UserSetting`. Include `@id`, `@unique`, `@relation`, `fields`/`references`, `onDelete`/`onUpdate` cascades, and `@@index`/`@@unique` constraints.

2. **Create `.env.example`** with `DATABASE_URL` (SQLite file-based for local dev: `DATABASE_URL="file:./dev.db"`; or PostgreSQL for production). Add `.env` to `.gitignore`.

3. **Align Prisma versions** in `package.json`: either bump `@prisma/client` to `^8.0.0-rc.43` (matching the CLI) or remove both Prisma packages entirely if no database is planned.

4. **Complete or remove `prisma.config.ts`**: add `orm: ormConfig({ contract, db: { connection: process.env['DATABASE_URL']! }, migrations: { dir: './prisma/migrations' } })` inside `definePrismaConfig`, or delete the file.

### P2 — High

5. **Generate initial migration:** After schema creation, run `prisma migrate dev --name init` to create the baseline migration under `prisma/migrations/`. Commit the migration folder.

6. **Create a database client module** (e.g., `src/db.ts` or `src/prisma/db.ts`) that instantiates the Prisma client with `DATABASE_URL` and exports a singleton instance.

7. **Add `prisma migrate deploy` to CI/CD build pipeline** for production deployments.

### P3 — Medium

8. **Add `.env` and `.env.local` to `.gitignore`** to prevent secret leakage.

9. **Add data-integrity guardrails:** consider `softDelete` patterns (`deletedAt DateTime?`) instead of hard deletes for `HistoryEntry` and `Bookmark` to preserve auditability.

## Bottom Line

**There is no database architecture to audit.** The repository contains zero database schema, zero migrations, zero entity definitions, zero connection configuration, and zero database client code. Every database capability requested — persistent browsing history, bookmarks, sessions, tabs, and user settings — is entirely absent and must be built from scratch, starting with a `prisma/schema.prisma` file and a properly configured `prisma.config.ts`.

### 7. Persistence Requirements

| Requirement | Supported? | Evidence | Recommended Fix |
|-------------|------------|----------|-----------------|
| Persistent browsing history | **No** | No `HistoryEntry` model | Create `HistoryEntry(userId, url, title, visitedAt, duration, isBookmarked)` |
| Bookmarks | **No** | No `Bookmark` model | Create `Bookmark(userId, url, title, favicon, createdAt, folderId?)` |
| Browser sessions | **No** | No `BrowserSession` model | Create `BrowserSession(userId, startedAt, endedAt?, isActive)` |
| Tabs | **No** | No `Tab` model | Create `Tab(sessionId, url, title, isActive, position, windowId?)` |
| User settings | **No** | No `UserSetting` model | Create `UserSetting(userId, key String @unique, value Json)` |

### 8. Migration Consistency

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|
| **No migrations exist and no migration tooling is configured.** There is no `prisma/migrations/` folder, no `migration.sql`, no `migration.toml`, and no baseline snapshot. | Critical | `prisma/migrations/` (missing) | After defining `schema.prisma`, run `prisma migrate dev` to generate the initial migration. Commit the migration folder. Add a `prisma migrate deploy` step to CI/CD. |

### 9. Data Integrity Issues

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|
| **No referential integrity is enforced.** Without foreign keys, there is no database-level guarantee that `HistoryEntry.userId` references a valid `User`, or that `Tab.sessionId` references a valid `BrowserSession`. | Critical | `prisma/schema.prisma` (missing) | Declare `@relation` with `fields` and `references` on every FK. |
| **No uniqueness constraints to prevent duplicate data.** A user could bookmark the same URL infinitely, or have multiple active sessions with no constraint. | High | `prisma/schema.prisma` (missing) | Add `@@unique` constraints where business logic requires uniqueness (e.g., one `UserSetting` per `(userId, key)`, one active `BrowserSession` per `userId` if applicable). |
| **No `DATABASE_URL` configured.** No environment variable or connection string exists for any database provider (PostgreSQL, SQLite, MySQL, MongoDB). | Critical | `.env` (missing), `prisma.config.ts` (no `db` section) | Create `.env.example` with `DATABASE_URL` (e.g., `postgresql://user:pass@localhost:5432/browser_db` or `file:./dev.db` for SQLite). Add `DATABASE_URL` to `.gitignore`. |

### 10. Prisma Configuration Drift

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|
| **`prisma.config.ts` is incomplete for database use.** It defines only `skills.agents` and omits `orm`, `contract`, `db`, and `migrations` entirely. | High | `prisma.config.ts` (lines 1-6) | Either complete the Prisma 8 config (`definePrismaConfig({ orm: ormConfig({ contract, db: { connection: process.env['DATABASE_URL']! }, migrations: { dir: './prisma/migrations' } }) })`) or remove the file if Prisma is not being adopted. |
| **Version mismatch:** `@prisma/client` is `^7.10.1` while `prisma` CLI is `^8.0.0-rc.43`. A v7 client paired with a v8-rc CLI is incompatible if Prisma is ever wired up. | High | `package.json` (lines 14, 33) | Align versions: either bump `@prisma/client` to `^8.x` (if adopting Prisma 8) or remove both Prisma packages (if not using a database). |
| **No primary keys, foreign keys, or key constraints are defined.** No `@id`, `@unique`, `@relation`, or `fields`/`references` declarations exist. | Critical | `prisma/schema.prisma` (missing) | Add `@id` primary keys (e.g., `id Int @id @default(autoincrement())` or `id String @id @default(cuid())`), `@unique` on natural keys (e.g., `Bookmark.url` per user), and `@relation` declarations with explicit FK fields. |

### 3. Ownership and Data Isolation

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|
| **No ownership model or multi-tenancy isolation exists.** With no `User` entity and no `userId` foreign keys on any table, there is no way to scope data to a specific user. | Critical | `prisma/schema.prisma` (missing) | Add a `User` model and require `userId` foreign keys on all user-scoped entities (`Bookmark`, `HistoryEntry`, `Tab`, `BrowserSession`, `UserSetting`). Add `@@index([userId])` for query performance. |

### 4. Constraints and Indexes

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|
| **No constraints or indexes are defined.** No `@@unique`, `@@index`, `@@map`, or check constraints exist. | Critical | `prisma/schema.prisma` (missing) | Add `@@unique([userId, url])` on `Bookmark` to prevent duplicate bookmarks. Add `@@index([userId, visitedAt])` on `HistoryEntry` for chronological queries. Add `@@index([sessionId])` on `Tab`. |

### 5. Cascading Behavior

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|
| **No cascade rules exist.** No `onDelete`, `onUpdate` cascade/restrict/set-null behavior is declared. | High | `prisma/schema.prisma` (missing) | Define cascades: `onDelete: Cascade` for `Bookmark`/`HistoryEntry` when a `User` is deleted; `onDelete: SetNull` or `Cascade` for `Tab` when a `BrowserSession` ends; `onDelete: Restrict` on `User` to prevent orphaned data. |

### 6. Data Types

| Finding | Severity | File Reference | Recommended Fix |
|---------|----------|----------------|-----------------|
| **No field data types are declared.** No scalar fields (`String`, `Int`, `DateTime`, `Boolean`, `Json`, `Bytes`) exist. | Critical | `prisma/schema.prisma` (missing) | Define appropriate types: `url String`, `title String`, `visitedAt DateTime @default(now())`, `favicon String?`, `contentHash String?`, `isPinned Boolean @default(false)`, `settings Json`, `windowId String?`. |