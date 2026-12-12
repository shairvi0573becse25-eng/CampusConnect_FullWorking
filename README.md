# Campus Connect — full-stack deployment package

The existing React/Vite frontend and its CSS/assets are retained. The website now uses a Node.js + Express API and MySQL database instead of browser-only localStorage demo data.

## Requirements
- Node.js 20 or newer
- MySQL 8.0 or newer

## Run locally
1. Create a MySQL database and tables by importing `database/schema.sql` in MySQL Workbench or running:
   `mysql -u root -p < database/schema.sql`
2. Copy `.env.example` to `.env` and set your MySQL credentials plus a long random `JWT_SECRET`.
3. Install packages: `npm install`
4. Start the API: `npm start`
5. In a second terminal, run `npm run dev` and open the Vite URL printed in the terminal.

The Vite development server forwards `/api` requests to `http://localhost:3000`.

## One-command local run with Docker

If Docker Desktop is installed, run `docker compose up --build` from this folder, then open `http://localhost:3000`. The first startup initializes MySQL using `database/schema.sql`. For a real deployment, change `DB_PASSWORD` and `JWT_SECRET` in your environment; do not use the local defaults.

## Production build
Run `npm install && npm run build && npm start`. Express serves the built frontend from `dist` and the API from `/api` on the same port.

## Deploy (Render or another Node host)
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Add a reachable MySQL 8 database.
- Set environment variables: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`.
- Do not commit `.env`. Use the host's environment-variable settings.
- Import `database/schema.sql` into the production database before opening the website.
- Ensure the hosting provider permits outbound connections from the app to the MySQL host.

## Features connected to the database
- Sign up and login (bcrypt password hashing, signed session token)
- Browse and search live events
- Create events (signed-in users)
- Save and unsave events per user
- Register and cancel registrations; seat counts are updated transactionally
- Planner calendar and lists use server-backed event, saved and registration data
- Contact form submissions

## Important
- The SQL schema creates the required tables and includes three starter events.
- The supplied Java project was a command-line JDBC backend, not a web API. Its data model and database name were used as the basis for the integrated web API; the original Java source is included under `reference-java-backend/` for reference.
- The visual frontend (stylesheets, page layout, images and visual components) has not been redesigned. Only data/authentication wiring was changed.
- Change `JWT_SECRET` to a unique, long random value before deployment.
