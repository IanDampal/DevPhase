# EDRMO-SIMS

A Sales and Inventory Management System for the Enterprise Development and Resource Management Office (EDRMO) of Mindanao State University at Naawan. This repository holds the web front end. It currently runs on mock data kept in the browser; a real Express and PostgreSQL back end will replace it later.

One app serves three roles:

- **Customer**: browse the catalog, hatchery harvests and hostel availability, and view their own purchase history.
- **Counter staff**: point of sale, inventory and restock requests, bookings, history, customers and reports.
- **Administrator**: dashboard, analytics, forecast, staff accounts, customers, reports and audit logs.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Recharts.

## Run locally

Requires Node.js 22.

```
npm install
npm run dev
```

Open http://localhost:5173.

Other commands:

```
npm run lint      # check code style
npm run build     # type-check and build to /dist
npm run preview   # preview the production build
```

### Demo logins (mock data, any password)

| Role | Where to sign in | Email |
|---|---|---|
| Customer | `/login` | `maria.santos@email.com` or `juan.delacruz@msun.edu.ph` |
| Counter staff | `/staff/login` | `staff@msunaawan.edu.ph` |
| Administrator | `/staff/login` | any email containing `admin`, for example `admin@msunaawan.edu.ph` |

The one-time code for sign-up and password reset is `123456` in the mock.

## Run with Docker

1. Install Docker Desktop and make sure it is running (the status shows "Engine running").
2. In the project folder, run: `docker compose up --build -d`
3. Open http://localhost:8080
4. Stop it with: `docker compose down`

After a code change, run the `docker compose up --build -d` command again to rebuild. The image is built in two stages: Node builds the app, then Nginx serves the built files. `nginx.conf` sends every route to `index.html`, so refreshing an inner page does not show a 404.

## Deployment

**Live site:** https://dev-phase-2zuv-sims-994b.vercel.app

The site is hosted on [Vercel](https://vercel.com) and deployed automatically from this GitHub repository.

- **Production**: every merge into `main` builds and publishes a new production deployment.
- **Preview**: every pull request gets its own preview link, posted by the Vercel bot.
- **Build settings**: framework Vite, build command `npm run build`, output folder `dist` (the defaults).
- **Page refresh**: `vercel.json` rewrites every path to `index.html`, so refreshing an inner page such as `/staff/login` works with React Router.
- **Environment variables**: none are needed for now, because the app uses mock data only. When a real back end is added, its address will be set as `VITE_API_URL` in the Vercel project settings, never in the code.

### How to roll back

In the Vercel project, open **Deployments**, choose an earlier deployment marked Ready, open its menu and choose **Promote to Production** (or **Instant Rollback**).

## CI/CD pipeline

| Stage | Tool | What happens |
|---|---|---|
| Continuous Integration | GitHub Actions (`.github/workflows/ci.yml`) | On every push and pull request to `main`: install with `npm ci`, run `npm run lint`, run tests if any, then `npm run build` |
| Continuous Deployment | Vercel | After a merge into `main`, Vercel builds and publishes the site |

Team workflow:

1. Create a branch, for example `feat/my-change`. Never commit straight to `main`.
2. Push the branch and open a pull request.
3. Wait for the CI check to turn green and open the Vercel preview link to test the change.
4. Merge the pull request. The production site updates in about a minute.

## Project structure

```
src/
  api/          mock API functions (swap for real HTTP calls later)
  mocks/        mock data and the shared demo database
  lib/          helpers and calculations
  components/   shared, staff/ and admin/ components
  pages/        customer pages, staff/ and admin/ pages
  types.ts      shared TypeScript types
Dockerfile, nginx.conf, docker-compose.yml   Docker setup
vercel.json                                  Vercel route rewrite
.github/workflows/ci.yml                     GitHub Actions CI
```

## Notes

- Demo data is stored in the browser's local storage. Clearing site data resets it.
- Security checks (role checks, ownership checks, price and quantity validation, hashed passwords, rate-limited one-time codes) must be enforced on the server when the real back end is built. The front end alone is not a security boundary.