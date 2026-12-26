# Task Manager backend

Beginner-friendly Express API backed by PostgreSQL. Run these commands from this directory:

```sh
npm install
cp .env.example .env
npm start
```

The same server hosts the Task Club frontend at `http://localhost:3000`. It is a responsive, no-build dashboard for creating, completing, filtering, and deleting tasks. The browser app calls the API on the same origin, so no separate frontend server or CORS configuration is needed.

Create the database and table before using task endpoints:

```sql
CREATE DATABASE task_manager;
\c task_manager
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

If `DATABASE_URL` is not set, `pg` uses its standard `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, and `PGDATABASE` settings. Use `npm test` to run the automated tests; they mock PostgreSQL and do not require a running database.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Check that the API is running |
| GET | `/tasks` | List tasks |
| GET | `/tasks/:id` | Read one task |
| POST | `/tasks` | Create a task (`title`, optional `description`) |
| PUT/PATCH | `/tasks/:id` | Update one or more of `title`, `description`, `completed` |
| DELETE | `/tasks/:id` | Delete a task |

## File guide

- `package.json` defines the project, dependencies, and start, development, and test commands.
- `.env.example` documents the port and database connection setting expected locally.
- `src/app.js` configures Express middleware and mounts routes. Keeping it separate makes it easy to test without opening a network port.
- `src/server.js` starts the HTTP server.
- `src/config/database.js` creates the shared PostgreSQL connection pool.
- `src/routes/taskRoutes.js` maps HTTP methods and paths to controller functions.
- `src/controllers/taskController.js` contains task validation and SQL-backed request handling.
- `tests/api.test.js` checks the health endpoint and CRUD behavior using Supertest and a mocked database pool.
