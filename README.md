# Task Board

A containerised full-stack task management application built with **React, Node.js, Express, PostgreSQL, and Docker Compose**.

Task Board demonstrates full-stack application development, REST API design, database integration, automated testing, containerisation, persistent storage, and reproducible local deployment.

## Demo

Watch the application running and see its core task-management workflow:

[Watch the Task Board demo](docs/videos/task-board-demo.mp4)

## Architecture

```text
                         Browser
                            |
                            v
                     Nginx / React
                    localhost:8080
                            |
                     /api/* proxy
                            |
                            v
                       Express API
                     localhost:3000
                            |
                            v
                        PostgreSQL
                   Internal Docker network
                            |
                            v
                       Named volume
                      postgres_data
```

The frontend is served by Nginx. Nginx forwards `/api/*` requests to the Express API, which reads and writes task data in PostgreSQL.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Frontend build tool | Vite |
| Web server and reverse proxy | Nginx |
| Backend | Node.js and Express |
| Database | PostgreSQL 17 |
| Database driver | node-postgres (`pg`) |
| Containerisation | Docker |
| Service orchestration | Docker Compose |
| API integration testing | Jest and Supertest |
| Version control | Git and GitHub |

## Features

- Create tasks with a title and description.
- Retrieve all tasks and individual tasks through the REST API.
- Update task completion status.
- Delete tasks.
- Filter tasks by all, active, and completed status.
- Display dashboard task statistics.
- Persist task data in PostgreSQL.
- Run automated API integration tests.
- Check service readiness with Docker healthchecks.
- Route frontend API requests through the Nginx reverse proxy.
- Build the frontend image using a multi-stage Docker build.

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
├── docs/
│   └── videos/
│       └── task-board-demo.mp4
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

- Docker Desktop with Docker Compose.
- Git.

Node.js and npm are needed on the host only when running or developing the application outside Docker. The Docker builds provide the Node.js environment used by the application containers.

## Environment Configuration

Create the API environment file from the example.

**Windows PowerShell**

```powershell
Copy-Item api/.env.example api/.env
```

**Linux/macOS**

```bash
cp api/.env.example api/.env
```

Open `api/.env` and replace any placeholder values with your local configuration. The PostgreSQL container and API must use matching database credentials; in this project, set `POSTGRES_PASSWORD` and `PGPASSWORD` to the same password.

Do not commit `api/.env` or any file containing real credentials. The example file is intended to contain placeholders only.

## Quick Start

After configuring `api/.env`, build and start the application from the project root:

```bash
docker compose up -d --build
```

Docker Compose starts the three application services:

1. PostgreSQL database.
2. Express API.
3. React frontend served by Nginx.

Check the service status and health information with:

```bash
docker compose ps
```

Open the frontend at <http://localhost:8080>.

## Services

| Service | Address / access |
|---|---|
| Frontend | <http://localhost:8080> |
| Express API | <http://localhost:3000> |
| API health check | <http://localhost:3000/health> |
| Task API routes | `http://localhost:3000/tasks` |
| PostgreSQL | Internal Docker network only; not published to the host |

The browser-facing frontend uses the Nginx `/api/` proxy. The API routes listed below are also available directly through the host-mapped Express API port.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | API health check |
| `POST` | `/tasks` | Create a task |
| `GET` | `/tasks` | Retrieve all tasks |
| `GET` | `/tasks/{id}` | Retrieve one task |
| `PATCH` | `/tasks/{id}` | Update a task |
| `DELETE` | `/tasks/{id}` | Delete a task |

### Create a Task

Example request body:

```json
{
  "title": "Complete project documentation",
  "description": "Document the Task Board architecture"
}
```

### Update a Task

Example request body to mark a task as completed:

```json
{
  "completed": true
}
```

## Automated Tests

Run the API integration tests inside the API container:

```bash
docker compose run --rm api npm test
```

The test suite uses Jest and Supertest. It covers:

- Successful task creation.
- Retrieving a task from the database.
- Rejection of invalid task input, such as an empty title.

## Database and Persistence

PostgreSQL stores its data in a Docker named volume. The Compose configuration mounts the volume at PostgreSQL's data directory:

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
```

A named volume keeps database files separate from the database container's lifecycle. Stopping and recreating the containers does not remove the stored records.

To stop and restart the application while preserving the database volume, run:

```bash
docker compose down
docker compose up -d
```

**Important:** `docker compose down -v` removes the named volume as well as the containers and networks. This deletes the database data stored in that volume.

### Database Schema Initialisation

The database schema is defined in:

```text
database/schema.sql
```

The script creates the `tasks` table with its primary key, title, description, completion status, and timestamps. Docker Compose mounts this script into PostgreSQL's `/docker-entrypoint-initdb.d/` directory.

The official PostgreSQL image runs initialisation scripts when it creates a new, empty database data directory. The script is not automatically rerun when an existing database volume is reused.

## Healthchecks and Startup Order

- PostgreSQL uses `pg_isready` to report whether the database is accepting connections.
- The API healthcheck sends an HTTP request to `/health`.
- The API service is configured to wait for PostgreSQL to become healthy before starting.
- The frontend service is configured to wait for the API to become healthy before starting.

These checks help Docker Compose manage service startup order and report service health. They do not replace application-level monitoring in a production deployment.

## Design Decisions

### Why Docker Compose?

Docker Compose defines the database, API, and frontend services in one configuration and provides a repeatable way to start the application locally.

### Why a named volume?

A named volume preserves PostgreSQL data when containers are stopped, removed, and recreated.

### Why Nginx?

Nginx serves the compiled React frontend and forwards API requests to the Express service, giving the browser one frontend entry point.

### Why parameterised SQL?

Parameterised queries keep user-provided values separate from SQL statements and help prevent SQL injection.

### Why automated tests?

Automated integration tests provide repeatable checks of important API behaviour and database interactions.

### Why a multi-stage frontend build?

The build stage uses Node.js and Vite to compile the frontend. The final image uses Nginx to serve the generated static files without carrying the Node.js build environment into the runtime image.

## Security Considerations

- Database credentials are supplied through environment variables rather than hard-coded in application source files.
- Local environment files are excluded from Git.
- Database queries use parameterised values.
- PostgreSQL is kept on the internal Docker network and is not published to the host in this Compose setup.
- Docker build contexts exclude local environment files.

This is a learning project, not a hardened production deployment. Review the limitations below before exposing it to public traffic.

## Current Limitations

- Authentication and user accounts are not implemented.
- Tasks are not associated with individual users.
- Pagination is not implemented.
- Production TLS and remote deployment are not configured.
- Non-root container execution and automated vulnerability scanning remain potential improvements.
- The application is a learning capstone and is not designed as a production-ready multi-user service.

## Author

**Felix Edinoh**  
AI Automation Builder | Backend and AI Systems Development

- GitHub: <https://github.com/felixbix>
- Portfolio: <https://felixbix.github.io>
