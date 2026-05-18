# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

LTI – Talent Tracking System. Full-stack scaffold: React (CRA + TypeScript) frontend and Express + Prisma (TypeScript) backend, with PostgreSQL via Docker Compose. The codebase is at an early stage — backend `index.ts` is essentially a single "hello" route, the Prisma schema has only a placeholder `User` model, and the frontend is still the CRA template. Most feature work means adding new modules, not modifying existing ones.

## Common commands

Backend (`cd backend`):
- `npm run dev` — start dev server with `ts-node-dev` autoreload on `http://localhost:3010`
- `npm run build` — compile TypeScript to `dist/` via `tsc`
- `npm start` — run compiled output (`dist/index.js`); requires `npm run build` first
- `npm test` — run Jest suite (ts-jest); tests live under `backend/src/tests/`
- `npm test -- path/to/file.test.ts` — run a single test file
- `npx prisma generate` — regenerate the Prisma client after editing `prisma/schema.prisma`
- `npx prisma migrate dev --name <name>` — create + apply a dev migration (no migrations exist yet)

Frontend (`cd frontend`):
- `npm start` — CRA dev server on `http://localhost:3000`
- `npm run build` — production build to `frontend/build/`
- `npm test` — Jest (note: uses local `jest.config.js`, not `react-scripts test`); tests live under `frontend/src/tests/`

Database (repo root):
- `docker-compose up -d` — start the Postgres container
- `docker-compose down` — stop it

## Architecture notes

- **Two independent npm workspaces**, not a monorepo. `backend/` and `frontend/` each have their own `package.json`, `tsconfig.json`, and `node_modules`. Install dependencies in each separately.
- **Backend entry point** is `backend/src/index.ts`. It exports `app` (named) and the Prisma client (default) so tests can import the Express app without starting the listener — but the file also calls `app.listen()` at module load, so importing it in tests will bind port 3010. If you add tests beyond the placeholder, wire `app.listen` behind a `require.main === module` guard or split the listener into a separate file.
- **Backend tests** are discovered by `testRegex: '(/tests/.*|(\\.|/)(test|spec))\\.tsx?$'` rooted at `backend/src`. Both `.ts` and `.js` matches under `src/tests/` will be picked up — note `src/tests/` currently contains both `app.test.ts` and a leftover `app.test.js`.
- **Frontend tests** use a custom `jest.config.js` (not `react-scripts test`), rooted at `frontend/src/tests/`. CRA's default jsdom + RTL setup still applies via `src/setupTests.ts`.
- **Prisma** uses `DATABASE_URL` from `backend/.env` (gitignored, not in the repo). The README quotes generic Postgres defaults, but `docker-compose.yml` actually provisions user `LTIdbUser`, password `D1ymf8wyQEGthFR1E9xhCq`, database `LTIdb` on port 5432 — match `DATABASE_URL` to those, not the README values. Example: `DATABASE_URL="postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb"`.
- **Swagger packages** (`swagger-jsdoc`, `swagger-ui-express`) are installed but not yet mounted in `index.ts`. If you add API docs, wire them here.
- **TypeScript targets** differ between sides: backend is `target: es5` / `module: commonjs` (Node), frontend is `target: es5` / `module: esnext` with `jsx: react-jsx` and `noEmit: true` (CRA owns emission). Don't try to share a single `tsconfig.json`.
- **No linter is wired into scripts** despite `eslint` + `prettier` being in backend devDependencies. There is no `lint` script — run ESLint manually if needed, or add a script.

## Conventions

- README is bilingual (English then Spanish). Code, identifiers, and commit messages are English; some inline comments and prose are Spanish. Keep new code/identifiers in English.
- Bilingual README: when meaningfully updating one language section, mirror the change in the other.
