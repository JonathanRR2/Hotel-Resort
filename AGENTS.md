# Hotel Resort — agent notes

## Commands

- `pnpm dev` / `npm run dev` — start the Vite dev server
- `pnpm build` / `npm run build` — typecheck (`tsc`) + production build into `dist/`
- `pnpm lint` / `npm run lint` — run ESLint
- `pnpm format` / `npm run format` — run Prettier
- `pnpm preview` / `npm run preview` — serve the production build
- `pnpm typecheck` / `npm run typecheck` — run the TypeScript compiler (`tsc`)

There is no test script yet. Current verification bar for changes: `pnpm lint`, `pnpm typecheck` and `pnpm build`.

## Architecture

- TypeScript (strict) + Vite 8 + React 19 + react-router-dom v7, typed TSX (no JS/JSX source anymore).
- MVC layout:
  - `src/models/` — Zod schemas, inferred TS types and demo data
  - `src/controllers/` — API base, request building/validation and send use cases
  - `src/pages/` — view components (React state / UI)
  - `src/App.tsx` — routing entry
- Entry chain: `index.html` → `src/main.tsx` → `src/App.tsx` → `src/pages/*`.

## Backend integration (pending)

- In `src/controllers/abonos.ts`: `const API = import.meta.env.VITE_API_URL ?? 'https://URL-DE-LA-API-DE-E4'` and `const usarAPI = import.meta.env.VITE_USAR_API === 'true'`.
- Env vars (Vite, prefixo `VITE_`): `VITE_API_URL`, `VITE_API_USER`/`VITE_API_PASS` (sent as Basic auth) y `VITE_USAR_API` (`'true'` activates the real API).
- Zod: `abonoSchema` validates the payload before sending (`POST /api/cuentas/abonos`) with the real API field names (snake_case: `numero_habitacion`, `nombre_participante`, `tipo_concurso`, `posicion`, `fecha_hora`).
- Currently simulated; when going live set `VITE_USAR_API=true` plus `VITE_API_URL` and `VITE_API_USER`/`VITE_API_PASS`.

## Toolchain quirks

- ESLint flat config in `eslint.config.js` covers `**/*.{js,jsx}` and `**/*.{ts,tsx}` via typescript-eslint, plus `eslint-config-prettier`.
- Prettier config in `.prettierrc` (`singleQuote`, `semi: false`); ignore file in `.prettierignore`.
- `@vitejs/plugin-react` uses Oxc; the React Compiler is not enabled.

## Gotchas

- Both `package-lock.json` (npm) and `pnpm-lock.yaml` (pnpm) are kept intentionally — both package managers are supported.
- No CI workflows or tests yet; env vars live in `.env` (gitignored) with `.env.example` as the template (`VITE_API_URL`, `VITE_USAR_API`).
