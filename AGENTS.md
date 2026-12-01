# Hotel Resort — agent notes

## Commands

- `pnpm dev` / `npm run dev` — start the Vite dev server
- `pnpm build` / `npm run build` — typecheck (`tsc`) + production build into `dist/`
- `pnpm lint` / `npm run lint` — run ESLint
- `pnpm preview` / `npm run preview` — serve the production build
- `pnpm typecheck` / `npm run typecheck` — run the TypeScript compiler (`tsc`)

There is no test or format script yet. Current verification bar for changes: `pnpm lint`, `pnpm typecheck` and `pnpm build`.

## Architecture

- TypeScript (strict) + Vite 8 + React 19 + react-router-dom v7, typed TSX (no JS/JSX source anymore).
- MVC layout:
  - `src/models/` — Zod schemas, inferred TS types and demo data
  - `src/controllers/` — API base, request building/validation and send use cases
  - `src/pages/` — view components (React state / UI)
  - `src/App.tsx` — routing entry
- Entry chain: `index.html` → `src/main.tsx` → `src/App.tsx` → `src/pages/*`.

## Backend integration (pending)

- In `src/controllers/abonos.ts`: `const API = 'https://URL-DE-LA-API-DE-E4'` and `const usarAPI = false`.
- Zod: `abonoSchema` validates the payload before sending (`POST /api/cuentas/abonos`).
- Currently a simulated flow (fake delay + console.log). Flip `usarAPI` to `true` and set the real API URL when the backend is ready.

## Toolchain quirks

- ESLint flat config in `eslint.config.js` covers `**/*.{js,jsx}` and `**/*.{ts,tsx}` via typescript-eslint.
- `@vitejs/plugin-react` uses Oxc; the React Compiler is not enabled.

## Gotchas

- Both `package-lock.json` (npm) and `pnpm-lock.yaml` (pnpm) are kept intentionally — both package managers are supported.
- No CI workflows, tests, or env vars configured yet; `.env` is gitignored and unused.
