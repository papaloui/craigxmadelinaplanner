# Craig and Madalina's Planner

Mobile-first Next.js + Prisma prototype scaffold.

Setup


1. Database selection

- For local development using SQLite (current default): your existing `.env` contains `DATABASE_URL="file:./dev.db"`. The app will run with SQLite out of the box.
- For production / PostgreSQL (recommended): set `DATABASE_URL` to a Postgres connection string and run migrations. A Postgres-ready Prisma schema is included at `prisma/schema.prisma`.

2. Install and run (SQLite)

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init --skip-seed
npm run seed
npm run dev
```

3. Convert / run migrations against Postgres (recommended for production)

Set `DATABASE_URL` to your Postgres database. Example `.env.postgres.example` is provided. Then run:

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

Notes
- The project schema was converted to a PostgreSQL-ready model (enums, arrays, and join tables) to better represent Ideas, Options, Plans, Participants, Busy, and Research.
- If you don't have Postgres locally, you can use Docker to start one quickly:

```bash
docker run --name planner-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_USER=postgres -e POSTGRES_DB=planner -p 5432:5432 -d postgres:15
# then set DATABASE_URL=postgresql://postgres:postgres@localhost:5432/planner
```

Importing spreadsheet data
- A CSV import endpoint exists at `/api/ideas/import`. For a one-time migration of your existing sheet, I can provide a script that reads the attached CSV and imports it into Postgres (or SQLite) preserving Idea names, Options, costs, locations, details, and links.

Notes
- Seed script adds the required initial Plans, Busy, and Research items.
- API routes are at `/api/plans`, `/api/busy`, `/api/research` providing basic CRUD.
- Calendar component is Sunday-first and highlights days by priority (busy overrides plans).
- This scaffold focuses on core data model, seed data, API, and a basic mobile-first Home UI.

Next steps (suggested):
- Complete Ideas CRUD and import CSV/XLSX tooling.
- Add authentication and Google Calendar sync service abstraction.
- Expand UI for Manage workspace (drawers, forms) and add unit tests.
