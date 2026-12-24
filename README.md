# Task Board

A containerised full-stack task management application built with React, Node.js, Express, PostgreSQL and Docker Compose.

This project demonstrates full-stack development, REST API design, database integration, automated testing, containerisation, persistent storage and reproducible deployment.

## Architecture

```text
                 Browser
                    |
                    v
              Nginx / React
             localhost:8080
                    |
                    | /api/*
                    v
               Express API
             localhost:3000
                    |
                    v
                PostgreSQL
               Internal only
                    |
                    v
              Named Volume
              postgres_data
```

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Build tool | Vite |
| Web server | Nginx |
| Backend | Node.js and Express |
| Database | PostgreSQL 17 |
| Database driver | node-postgres (pg) |
| Containerisation | Docker |
| Orchestration | Docker Compose |
| API testing | Jest and Supertest |
| Version control | Git |

## Features

- Create tasks with titles and descriptions.
- Retrieve all tasks and individual tasks.
- Update task completion status.
- Delete tasks.
- Filter all, active and completed tasks.
- Dashboard statistics.
- PostgreSQL persistent storage.
- Automated API integration tests.
- Docker healthchecks.
- Nginx reverse proxy.
- Multi-stage frontend Docker build.

## Project Structure

```text
task-board/
├── api/
│   ├── src/
│   │   ├── routes/
│   │   │   └── taskRoutes.js
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── db.js
│   │   ├── check-db.js
│   │   └── init-db.js
│   ├── tests/
│   │   └── taskRoutes.test.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .dockerignore
│   ├── package.json
│   └── vite.config.js
│
├── database/
│   └── schema.sql
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

- Docker Desktop
- Docker Compose
- Git

Node.js and npm are required only for local development outside Docker.

## Environment Configuration

Create your local environment file from the example.

Windows PowerShell:

```powershell
Copy-Item api/.env.example api/.env
```

Linux/macOS:

```bash
cp api/.env.example api/.env
```

Edit `api/.env` and replace the placeholder password.

Use the same password for `POSTGRES_PASSWORD` and `PGPASSWORD`.

Never commit your actual `.env` file to Git.

## Quick Start

After configuring your environment, start the complete application with Docker Compose. On a fresh database volume, PostgreSQL automatically initialises the schema using database/schema.sql

```bash
docker compose up -d --build
```

Docker Compose starts the three services:

- PostgreSQL database
- Express API
- React frontend served by Nginx

## Services

| Service | Address |
|---|---|
| Frontend | http://localhost:8080 |
| API | http://localhost:3000 |
| API Health | http://localhost:3000/health |
| API Reference | See REST API Endpoints below |
| PostgreSQL | Internal Docker network only |

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | API health check |
| POST | /tasks | Create a task |
| GET | /tasks | Retrieve all tasks |
| GET | /tasks/{id} | Retrieve one task |
| PATCH | /tasks/{id} | Update a task |
| DELETE | /tasks/{id} | Delete a task |

### Example: Create a Task

```json
{
  "title": "Complete project documentation",
  "description": "Document the Task Board architecture"
}
```

### Example: Update a Task

```json
{
  "completed": true
}
```

## Automated Tests

Run the API tests inside Docker:

```bash
docker compose run --rm api npm test
```

Testing uses Jest and Supertest.

The integration tests cover:

- Successful task creation.
- Retrieving a task from PostgreSQL.
- Rejecting invalid task input.

## Database Persistence

PostgreSQL uses a Docker named volume:

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
```

This keeps database records separate from the lifecycle of the database container.

To stop and recreate the application:

```bash
docker compose down
docker compose up -d
```

The named volume preserves database records.

**Warning:** `docker compose down -v` removes the named volume and deletes its stored database data.

### Database Schema

The database structure is defined in:

```text
database/schema.sql
```

The schema creates the `tasks` table, including its primary key, task title, description, completion status and timestamps.

Docker Compose mounts database/schema.sql into PostgreSQL's /docker-entrypoint-initdb.d/ directory. PostgreSQL automatically executes this script when initialising a new, empty database volume. The script does not run again when an existing database volume is reused.

## Healthchecks

Docker Compose uses PostgreSQL's `pg_isready` command to verify database readiness.

The API healthcheck sends an HTTP request to `/health`.

The API depends on PostgreSQL being healthy before starting.

The frontend depends on the API being healthy before starting.

## Image Versioning

The initial application images use version `0.1.0`.

Images are additionally tagged with the Git commit SHA to identify the source revision used to build them.

Initial implementation commit:

```text
d9cd7b12f5e9505c343fd60a143b94b853d19c43
```

Initial image tags:

```text
task-board-api:0.1.0

task-board-api:sha-d9cd7b12f5e9505c343fd60a143b94b853d19c43

task-board-frontend:0.1.0

task-board-frontend:sha-d9cd7b12f5e9505c343fd60a143b94b853d19c43
```

## Design Decisions

### Why Docker Compose?

It manages the application services through one configuration and provides a reproducible startup process.

### Why a named volume?

It preserves database records when containers are removed and recreated.

### Why Nginx?

It serves the compiled React application and forwards API requests to Express.

### Why parameterised SQL?

It separates SQL commands from user-provided values, helping protect against SQL injection.

### Why automated tests?

They provide repeatable verification of API behaviour and database integration.

### Why multi-stage builds?

The frontend is built using Node.js, while the final image uses Nginx to serve the compiled application without including the Node.js development environment.

## Security

- Database credentials are stored in environment variables.
- `.env` files are excluded from Git.
- API database queries use parameterised values.
- PostgreSQL is not published to the host in the Docker Compose deployment.
- Docker build contexts exclude local environment files.

## Current Limitations

- Authentication and user accounts are not implemented.
- Tasks are not associated with individual users.
- Pagination is not implemented.
- The application is designed as a learning capstone, not a production multi-user service.
- Production TLS and remote deployment are not configured.
- Non-root container execution and automated vulnerability scanning remain future improvements.

## Author

**Felix Edinoh**

AI Automation Builder | Backend and AI Systems Development

GitHub: https://github.com/felixbix

Portfolio: https://felixbix.github.io