# Groundwork

Track the work behind a software / IT job search, and show it off.

- **Progress dashboard**: weekly hours by category, activity heatmap, coding streak, outreach totals, recent activity.
- **Portfolio dashboard**: profile, animated 3D project carousel, flip-card certification carousel, experience timeline and a skills cloud.
- **Categories**
  - **Networking**: events (time and contacts made), LinkedIn messages sent and replies, video call intros.
  - **Coding Challenges**: LeetCode / HackerRank / etc. problems with difficulty, time spent and topics.
  - **Projects**: showcase plus time logged per project.
  - **Job Experience**: timeline of tech roles (Software Engineering, QA, IT, AI Training, Data, DevOps…).
  - **Certifications**: earned and in progress, with expiry warnings.

## Quick start (demo mode, no database)

```bash
npm install
npm run dev          # http://localhost:5173
```

Demo mode loads realistic sample data and saves your changes to the browser's `localStorage`.
Use **Reset demo data** in the sidebar to start over.

## Stack

| Layer | Choice |
|---|---|
| Language | TypeScript everywhere |
| Frontend | React 19 + Vite, React Router |
| Styling / animation | Tailwind CSS v4, Motion (formerly Framer Motion) |
| Data fetching | TanStack Query |
| Forms / validation | React Hook Form + Zod (schemas shared with the API) |
| Charts | Recharts |
| Backend | Express 5 (in-memory store today, Postgres-ready) |

## Layout

```
apps/
  web/     React app (pages, components, demo data client)
  api/     Express API with a Repository interface
packages/
  shared/  Zod schemas, types, date helpers and demo seed data
```

### How demo mode works

The UI only talks to an `ApiClient` interface (`apps/web/src/lib/api`).

- `DemoApiClient` reads and writes `localStorage` and is seeded from `packages/shared/src/seed.ts`.
- `HttpApiClient` calls the Express API.

`VITE_DEMO_MODE` chooses between them (on by default). To use the API instead:

```bash
npm run dev:api                             # http://localhost:4000
# apps/web/.env.local
VITE_DEMO_MODE=false
VITE_API_URL=http://localhost:4000
```

The API's routes are generic: `GET|POST /api/:collection` and `GET|PATCH|DELETE /api/:collection/:id`, where the
collection is one of `jobs, projects, projectSessions, challenges, events, linkedin, intros, certifications`.
Request bodies are validated with the same Zod schemas the forms use.

### Adding PostgreSQL later

1. Add Prisma (or Drizzle) to `apps/api` and model the tables from `packages/shared/src/schemas.ts`.
2. Write a `PostgresRepository` that implements `apps/api/src/repository/types.ts`.
3. Swap it in for `InMemoryRepository` in `apps/api/src/index.ts`. No route or UI changes needed.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the web app |
| `npm run dev:api` | Start the API with reload on save |
| `npm run build` | Typecheck and build the web app to `apps/web/dist` |
| `npm run typecheck` | Typecheck every package |

## License

Copyright (c) 2026 Alan Shirk. All rights reserved. The code is public for viewing only. See [LICENSE](LICENSE).
