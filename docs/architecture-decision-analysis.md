# Architecture Decision Analysis: CLI-Style Web Browsing Application

**Repository:** `c:\Users\user\Desktop\CLI-TestSite`  
**Date:** 2026-12-13  
**Context:** Current stack is Vite + React 19 + TypeScript. Goal: evolve into a CLI-style web browsing application.

---

## 1. Frontend Terminal Interface and Command Input

### Requirements
- A terminal-like UI: command input line, output area, scrollback history.
- Keyboard-focused interaction: Enter to submit, arrow keys for history navigation, Tab for completion (optional).
- Visual styling: monospace font, dark/light theme, prompt indicator (e.g., `>`), cursor.

### Feasibility with React + Vite
- **High.** React is well-suited for a terminal UI component. A single `Terminal` component can manage:
  - `inputValue` state for the current command line.
  - `output` array of `{ type: 'command' | 'output' | 'error', text: string }` entries.
  - `history` array of previously entered commands.
- No canvas/WebGL needed; standard DOM elements (`<div>`, `<input>`, `<pre>`) suffice.
- Existing `App.tsx` can be replaced or wrapped by the terminal shell without changing the Vite/React foundation.

### Technical Necessity
- A `Terminal` React component with input/output state management.
- Keyboard event handling (`onKeyDown` for Enter, Up/Down arrows).

## 12. Phased Implementation Roadmap

### Phase 1: Core Terminal + Local Commands (Frontend Only)
**Goal:** Working terminal UI with commands that don't require network.

Tasks:
1. Replace `App.tsx` with terminal shell (`Terminal`, `OutputPane`, `CommandInput`).
2. Implement command registry and parser (`open`, `back`, `forward`, `history`, `clear`, `help` as stubs).
3. Implement in-memory browser state (current URL, history stack, single tab).
4. Enable `strict: true` in `tsconfig.app.json`.
5. Add type-aware ESLint rules.

Validation: `npm run lint`, `npm run build`, manual terminal interaction.

### Phase 2: Backend Proxy for Website Fetching
**Goal:** Fetch and display external website content.

Tasks:
1. Create Express server (`server/index.ts`) with `POST /api/fetch`.
2. Implement server-side fetch with SSRF protection, URL validation, size/timeout limits.
3. Implement HTML extraction (strip scripts/styles, convert to text).
4. Configure CORS between frontend and backend.
5. Frontend `api/fetch.ts` calls backend; `open` command uses it.
6. Display fetched text in terminal output.

Validation: Backend starts, `curl POST /api/fetch` returns text, frontend displays external site content.

### Phase 3: Multi-Tab and Navigation History
**Goal:** Multiple tabs, back/forward, tab switching.

Tasks:
1. Extend browser state to support multiple tabs (each with own URL + history stack).
2. Commands: `tab new`, `tab list`, `tab switch <id>`, `tab close`.
3. Back/forward navigation per tab.
4. Persist tabs/history to `localStorage` (optional, simple persistence).

Validation: Open multiple tabs, switch between them, back/forward works per tab.

### Phase 4: Bookmarks and Settings (Optional Enhancement)
**Goal:** Persistent bookmarks and user settings.

Tasks:
1. `localStorage`-based bookmarks (`bookmark add <url>`, `bookmark list`, `bookmark remove`).
2. Settings (theme, default search engine).
3. No database needed yet.

### Phase 5: Production Hardening (Optional Enhancement)
**Goal:** Deployable application.

Tasks:
1. Combine frontend build output served by Express (single-origin deployment) or separate static host + API host.
2. CSP headers, rate limiting on `/api/fetch`.
3. CI/CD pipeline (lint + build + test).
4. Error boundaries, loading states, retry logic.

## 13. Technical Necessities vs Optional Enhancements

### Technical Necessities (Must Have)
1. **Backend proxy** — required to bypass CORS for external website fetching.
2. **SSRF protection on backend** — security requirement when fetching arbitrary URLs.
3. **Command parser + registry** — core of CLI interface.
4. **Terminal UI component** — primary user interface.
5. **HTML-to-text extraction** — backend must strip scripts/styles before sending to frontend.
6. **No `dangerouslySetInnerHTML` with raw external content** — XSS prevention.
7. **Strict TypeScript + type-aware linting** — prevents runtime type errors in network/state code.

### Optional Enhancements (Can Be Deferred)
1. **Multiple tabs** — start with single-tab, add tabs later.
2. **`localStorage` persistence** — session-only state is acceptable for MVP.
3. **Bookmarks** — not required for a basic browsing CLI.
4. **Backend database (SQLite/Prisma)** — only needed if structured data grows beyond `localStorage`.
5. **Readability article extraction** — simple text stripping is sufficient for MVP.
6. **Authentication** — explicitly not assumed.
7. **Redux/Zustand** — React `useReducer` or Context is sufficient initially.
8. **Docker/containerization** — optional for deployment.

## Bottom Line

Keep the **Vite + React + TypeScript** frontend stack. **Add a lightweight Node.js/Express backend** because CORS makes frontend-only fetching of arbitrary websites impossible. Remove `@prisma/client` (unused, version-mismatched). Start with a single-tab terminal UI, server-side fetch + extraction, and in-memory state. Add persistence and multi-tab only after the core fetch-and-display loop works.

## 11. Recommended Architecture

### Overview
**Frontend + Lightweight Node.js Backend.** React/Vite frontend provides the terminal UI and command interface. Express backend proxies website fetches, extracts readable content, and enforces security.

### Folder Structure

```
CLI-TestSite/
├── client/                 # Vite + React frontend (or keep at root)
│   ├── index.html
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx         # Terminal shell
│   │   ├── components/
│   │   │   ├── Terminal.tsx
│   │   │   ├── OutputPane.tsx
│   │   │   └── CommandInput.tsx
│   │   ├── commands/
│   │   │   ├── registry.ts
│   │   │   ├── parser.ts
│   │   │   ├── open.ts
│   │   │   ├── back.ts
│   │   │   ├── forward.ts
│   │   │   ├── history.ts
│   │   │   └── help.ts
│   │   ├── state/
│   │   │   └── browserState.ts   # tabs, history, current URL
│   │   ├── api/
│   │   │   └── fetch.ts          # thin wrapper around fetch to /api/*
│   │   └── types/
│   │       └── index.ts
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json (or root package.json)
├── server/                 # Node.js + Express backend
│   ├── index.ts            # Express app entry
│   ├── routes/
│   │   └── fetch.ts        # POST /api/fetch
│   ├── services/
│   │   ├── fetcher.ts      # server-side fetch with SSRF protection
│   │   └── extractor.ts    # HTML → readable text
│   ├── middleware/
│   │   └── cors.ts
│   └── tsconfig.json
├── shared/                 # Types shared between client and server (optional)
│   └── types.ts
├── package.json            # Root: scripts for client + server
├── tsconfig.json
└── .env.example            # PORT, CLIENT_URL, etc.
```

### Required Dependencies

**Backend (new/production):**
- `express` (already in `package.json` — keep it)
- `cors` (for cross-origin if frontend and backend are on separate origins)
- `@types/express` (already in `package.json` — keep it)

**Frontend:**
- `react`, `react-dom` (already present)
- No new frontend dependencies required for MVP

**Not Required (explicitly):**
- Prisma, `@prisma/client` — remove (unused, version mismatch)
- PostgreSQL — not assumed
- Authentication — not assumed
- Redux/Zustand — optional enhancement only if state grows complex

### Dependency Changes from Current State
- **Keep:** `express`, `@types/express`, `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `typescript`, `eslint` family.
- **Remove:** `@prisma/client` (unused, version mismatch with `prisma` CLI).
- **Add (optional):** `cors` if frontend/backend are separate origins.

## 10. Comparison: Frontend-Only vs Frontend + Lightweight Node.js Backend

| Criterion | Frontend-Only | Frontend + Node.js Backend |
|-----------|---------------|---------------------------|
| Can fetch arbitrary websites | **No** (CORS blocks it) | **Yes** (server-side fetch) |
| HTML extraction | Client-side (limited) | Server-side (cheerio/readability) |
| SSRF protection | N/A | Backend-enforced |
| Deployment complexity | Low (static host) | Medium (two services or one combined) |
| CORS configuration | N/A | Required between frontend and backend |
| Uses existing `express` dep | No | Yes |
| Persistence options | `localStorage` only | `localStorage` + backend SQLite/file |
| Feasibility for goal | **Not feasible** | **Feasible** |

**Conclusion:** Frontend-only is not viable. A lightweight Node.js backend is **technically necessary** because of CORS. The `express` dependency already in `package.json` should be kept and used.

## 6. Browser Navigation, History, and Multiple Tabs

### State Model
- **Current URL:** `string | null`
- **History stack:** `Array<{ url, title, timestamp }>` for back/forward
- **Tabs:** `Array<{ id, url, title, isActive }>` — each tab has its own history stack
- **Active tab ID:** `string`

### Frontend Management
- All navigation state lives in React state (or a lightweight store like Zustand, or plain `useReducer`).
- Commands:
  - `open <url>` → sets active tab URL, pushes to history.
  - `back` → pops previous entry in active tab's history.
  - `forward` → re-applies next entry (requires a separate forward stack or index pointer).
  - `tab new` → creates new tab with blank/about:page.
  - `tab list` → lists all tabs.
  - `tab switch <id>` → changes active tab.

### Persistence within Session
- State is held in memory. Page refresh loses history/tabs unless persisted to `localStorage` (optional enhancement).

## 7. Persistence Requirements and Suitable Storage Technologies

### What Needs Persisting?
- Bookmarks (optional — user did not explicitly require them, but a browser typically has them).
- Browsing history (optional — could be session-only).
- User settings (e.g., theme, default search engine).
- Tab sessions (nice-to-have: restore tabs on reload).

### Storage Options (No Prisma/PostgreSQL Assumption)

| Technology | Where | Capacity | Best For |
|------------|-------|----------|----------|
| `localStorage` | Frontend | ~5 MB | Bookmarks, settings, simple history |
| `IndexedDB` | Frontend | ~50%+ of disk | Larger history, cached page content |
| SQLite file (backend) | Backend | Unlimited | Structured bookmarks/history if backend is adopted |
| In-memory (React state) | Frontend | RAM only | Current session tabs, history (lost on refresh) |

### Recommendation
- Start with **in-memory state** for tabs and navigation (simplest).
- Add **`localStorage`** for bookmarks and settings if needed later (zero dependencies).
- **Do not** introduce Prisma or PostgreSQL unless structured relational data is proven necessary. A file-based SQLite on the backend would be the next step if the backend grows.

## 8. Security Considerations When Retrieving and Displaying External Web Content

### Threats

| Threat | Description | Mitigation |
|--------|-------------|------------|
| **XSS** | External HTML contains `<script>` or inline event handlers that execute in frontend context. | Backend strips all `<script>` tags and event handlers. Frontend displays as plain text or sanitized HTML only. Never `dangerouslySetInnerHTML` with raw external HTML. |
| **SSRF** | Backend fetches internal URLs (`http://localhost`, `http://169.254.169.254`, internal IPs). | Backend validates URL scheme (only `http:`/`https:`), blocks private IP ranges (RFC 1918), blocks `localhost`. |
| **Clickjacking / Framing** | N/A for terminal UI (no iframe rendering planned). | Not applicable if content is text-only. |
| **Data exfiltration** | User visits malicious site that sends data elsewhere. | Backend proxy only fetches on user command; no automatic prefetching. |
| **Large response DoS** | Malicious site returns 100MB HTML. | Backend enforces response size limit (e.g., 2 MB) and timeout. |

### Recommended Security Stack
- **Backend:** URL validation, SSRF protection, size/timeout limits, strip scripts/styles.
- **Frontend:** Content Security Policy (CSP) header, `textContent` instead of `innerHTML` for external content.

## 9. Deployment Implications

### Frontend-Only (Vite Build)
- Deploy static assets (`dist/`) to any static host (Vercel, Netlify, GitHub Pages, S3 + CloudFront).
- **Blocker:** Cannot fetch external websites due to CORS. Not viable for this application.

### Frontend + Node.js Backend
- Two deployable units:
  1. **Frontend:** Vite build → static assets → static host or served by backend.
  2. **Backend:** Node.js/Express server → API routes (`/api/fetch`, etc.) → server or container (Docker, Fly, Railway, etc.).
- CORS must be configured on the backend to allow the frontend origin.
- Environment variables: `BACKEND_URL` (frontend), `PORT` (backend).
- If both served from same origin (backend serves static frontend), CORS is simplified.

### Recommended Deployment
- Serve the Vite-built frontend from the Express backend (single origin), or
- Deploy frontend to static host and backend to API host with CORS configured.

## 3. Fetching External Websites and Handling CORS Restrictions

### The CORS Problem (Critical)
- Browsers enforce **Cross-Origin Resource Sharing (CORS)** on `fetch()` calls from JavaScript running in the browser.
- When the React frontend calls `fetch('https://example.com')`, the browser blocks the response unless `example.com` sends `Access-Control-Allow-Origin: *` (or the frontend's origin).
- **Most websites do not send CORS headers.** A frontend-only application cannot directly fetch and display arbitrary external websites.

### Consequence
- Frontend-only architecture is **not feasible** for a general-purpose web browser. It can only fetch resources from origins that explicitly opt into CORS.
- A backend proxy is **technically necessary** for fetching arbitrary websites.

## 4. Whether a Backend Proxy Is Necessary

### Yes — for external website fetching.

A lightweight Node.js backend (Express, already declared in `package.json` but unused) acts as a server-side fetcher:

1. Frontend sends `POST /api/fetch` with `{ url: 'https://example.com' }`.
2. Backend uses Node.js `fetch` (or `undici`) to retrieve the page server-side. **No CORS restrictions apply server-to-server.**
3. Backend extracts readable text / sanitized HTML and returns it to the frontend.
4. Frontend displays the result in the terminal UI.

### Backend Responsibilities
- Fetch remote HTML.
- Extract main content (strip navigation, ads, boilerplate).
- Convert HTML to plain text or sanitized HTML fragment.
- Return structured JSON: `{ title, text, url, links: [] }`.

### Frontend-Only Alternative (Not Recommended)
- Could use a third-party CORS proxy service (e.g., `https://corsproxy.io/?url=...`).
- **Problem:** Unreliable, rate-limited, adds third-party dependency, privacy concerns (URLs sent to proxy service), not suitable for production.
- **Verdict:** Not acceptable for a self-contained application.

## 5. HTML-to-Readable-Text Extraction

### Options

| Approach | Location | Pros | Cons |
|----------|----------|------|------|
| Native `DOMParser` + `textContent` | Frontend | Zero dependencies, fast | Must receive HTML first (blocked by CORS), no readability heuristics |
| `cheerio` or `jsdom` | Backend | Server-side DOM parsing, readability heuristics, strip scripts/styles | Adds backend dependency |
| Readability library (e.g., `@mozilla/readability`) | Backend | Article extraction quality | Larger dependency, more complex |

### Recommendation
- Perform extraction on the **backend**. The backend receives raw HTML, strips `<script>`, `<style>`, `<nav>`, `<footer>`, `<aside>`, converts to plain text or sanitized HTML, and returns a compact payload.
- Frontend displays the returned text in the terminal output area. No HTML parsing needed on the client.

## 2. Command Parsing and Command Registration

### Requirements
- Parse raw input strings into structured commands: `open https://example.com`, `back`, `forward`, `search <query>`, `tab new`, `tab list`, `history`, `clear`, `quit`.
- Support arguments, flags, and quoted strings.
- Extensible command registry so new commands can be added without modifying the parser core.

### Feasibility with React + Vite
- **High.** A simple command router can be implemented in pure TypeScript:
  - `commandRegistry: Map<string, CommandHandler>` where each handler receives parsed arguments and returns output (or a Promise of output).
  - Parser splits input by whitespace, respects quotes, identifies command name and args.
  - No external parsing library needed for this scale.

### Recommended Minimal Design
```ts
type CommandHandler = (args: string[]) => string | Promise<string>
interface Command {
  handler: CommandHandler
  description: string
  argCount: 'exact' | 'min' | 'any'
}
```

### Technical Necessity
- Command registry module (`src/commands/registry.ts`).
- Parser module (`src/commands/parser.ts`).
- Built-in commands: `open`, `back`, `forward`, `history`, `clear`, `help`.