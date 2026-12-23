# Ciel Music API

A RESTful API for managing artists, albums, and music discographies, with external music metadata integration through MusicBrainz.

Developed as the final project for the Full Stack JavaScript course at BIOS, Uruguay — 2026.

## Project Overview

Ciel Music is a full-stack music discovery and library management platform that combines a relational database, a REST API, and a React frontend.

The application allows users to discover artists, manage music collections, explore discographies, and access album tracklists.

## Technologies

- Node.js 24
- JavaScript (ES Modules)
- Express
- PostgreSQL
- Supabase
- Prisma ORM
- Zod
- JSON Web Token (JWT)
- bcryptjs
- MusicBrainz API
- Node Test Runner
- Git and GitHub

## Features

- Complete CRUD operations for artists and albums.
- User registration and authentication.
- JWT-protected endpoints.
- Password hashing with bcryptjs.
- Artist search, pagination, and filtering.
- MusicBrainz integration.
- External API caching and retry handling.
- Album covers and release dates.
- Tracklists and track durations.
- Relational data persistence.
- Request validation and HTTP error handling.
- Automated integration tests.
- React frontend integration.

## Architecture

The project follows a layered architecture to separate responsibilities and improve maintainability.

| Directory | Responsibility |
|---|---|
| routes | API endpoint definitions |
| controllers | HTTP request and response handling |
| services | Business logic and database operations |
| middlewares | JWT authentication |
| validators | Request validation using Zod |
| lib | Prisma client configuration |
| prisma | Database schema and migrations |
| scripts | Music metadata import and maintenance |
| tests | Automated integration tests |

Request flow:

Client → Routes → Middleware → Controllers → Services → Prisma → PostgreSQL

## Database Model

### Artista (Artist)

| Field | Type |
|---|---|
| id | Integer — Primary Key |
| nombre | String |
| pais | String — Optional |
| genero | String — Optional |
| fotoUrl | String — Optional |
| musicbrainzId | String — Unique, Optional |
| createdAt | DateTime |

### Album

| Field | Type |
|---|---|
| id | Integer — Primary Key |
| titulo | String |
| anio | Integer |
| descripcion | String — Optional |
| portadaUrl | String — Optional |
| musicbrainzId | String — Unique, Optional |
| fechaLanzamiento | String — Optional |
| artistaId | Integer — Foreign Key |
| createdAt | DateTime |

### Cancion (Track)

| Field | Type |
|---|---|
| id | Integer — Primary Key |
| titulo | String |
| numero | Integer |
| disco | Integer |
| duracion | Integer — Milliseconds, Optional |
| musicbrainzId | String — Optional |
| albumId | Integer — Foreign Key |
| createdAt | DateTime |

### Usuario (User)

| Field | Type |
|---|---|
| id | Integer — Primary Key |
| nombre | String |
| email | String — Unique |
| password | String — Hashed |
| createdAt | DateTime |

## Entity Relationships

    Artista (1) ───────── (N) Album
                               │
                              (1)
                               │
                              (N)
                            Cancion

    Usuario (Authentication)

- One artist can have multiple albums.
- Each album belongs to one artist.
- One album can contain multiple tracks.
- Each track belongs to one album.
- Deleting an album automatically deletes its associated tracks.
- Users are managed independently for authentication.

## Installation and Setup

### Requirements

- Node.js 24
- npm
- PostgreSQL database or Supabase account

### 1. Clone the repository

    git clone https://github.com/Cielvivona/ciel-music-api.git
    cd ciel-music-api

### 2. Install dependencies

    npm ci

### 3. Configure environment variables

    cp .env.example .env

Configure the following variables with your own credentials:

    DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
    JWT_SECRET="YOUR_SECRET_KEY"
    JWT_EXPIRES_IN="7d"

Never commit actual credentials to the repository.

### 4. Generate the Prisma client

    npx prisma generate --config prisma7.config.ts

### 5. Apply database migrations

    npx prisma migrate deploy --config prisma7.config.ts

The project includes three database migrations covering the initial schema, user authentication, and discography metadata.

### 6. Start the server

    npm run dev

The API will be available at:

http://127.0.0.1:3000

## API Endpoints

### General

| Method | Endpoint | Access |
|---|---|---|
| GET | / | Public |

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |

### Artists

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/db/artistas | Public |
| GET | /api/db/artistas/:id | Public |
| POST | /api/db/artistas | Protected |
| PUT | /api/db/artistas/:id | Protected |
| DELETE | /api/db/artistas/:id | Protected |

The artist detail endpoint includes its associated albums.

### Albums

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/db/albums | Public |
| GET | /api/db/albums/:id | Public |
| POST | /api/db/albums | Protected |
| PUT | /api/db/albums/:id | Protected |
| DELETE | /api/db/albums/:id | Protected |

The album detail endpoint includes artist information and its associated tracklist.

### MusicBrainz

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/artistas?nombre=Prince | Public |

External artist searches retrieve music metadata from MusicBrainz without automatically storing the results in PostgreSQL.

## Pagination and Filtering

The artist listing endpoint supports the following query parameters:

| Parameter | Description |
|---|---|
| page | Page number |
| limit | Results per page |
| nombre | Filter by artist name |
| pais | Filter by country |
| genero | Filter by musical genre |

Examples:

    GET /api/db/artistas?page=1&limit=10

    GET /api/db/artistas?genero=Rock

    GET /api/db/artistas?pais=Uruguay

## Authentication and Security

Users can register and authenticate using their email address and password.

Passwords are securely hashed using bcryptjs.

Successful authentication returns a JWT, which must be included in the Authorization header when accessing protected endpoints:

    Authorization: Bearer YOUR_TOKEN

Database credentials and JWT secrets are managed through environment variables and excluded from version control.

CORS is configured to allow requests from the local React frontend at http://localhost:5173.

## Data Validation

Zod is used to validate registration, authentication, artist creation, and album management requests.

Invalid requests return HTTP 400 responses with error information.

## HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid request data |
| 401 | Missing or invalid authentication |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |
| 502 | External API error |
| 503 | External service temporarily unavailable |

## MusicBrainz Integration

The application integrates with MusicBrainz, an open music encyclopedia, to retrieve external music metadata.

The integration includes:

- Artist discovery.
- MusicBrainz identifiers.
- Artist country and genre information when available.
- Artist profile links.
- In-memory response caching.
- Request rate limiting.
- Retry handling for temporary service failures.

MusicBrainz availability and metadata completeness may affect external search results.

## Data Import Scripts

The scripts directory contains utilities developed to populate and maintain the demonstration music library.

| Script | Purpose |
|---|---|
| asignar-portadas.ts | Assign album cover paths |
| corregir-titulos.ts | Correct album titles |
| sincronizar-discografia.ts | Synchronize discography metadata |
| vincular-musicbrainz.ts | Associate MusicBrainz identifiers |
| importar-canciones.ts | Import album tracklists |

These scripts were designed for the existing demonstration dataset. Some depend on specific database record IDs and should be reviewed before running them against a different database.

## Automated Tests

Integration tests are written in TypeScript using the native Node.js test runner and tsx.

With the API server running and PostgreSQL available, execute:

    npm test

### Test Coverage

1. Root endpoint availability.
2. Artist listing response.
3. Invalid pagination validation.
4. Unauthorized artist creation.
5. Missing MusicBrainz search parameter validation.

### Verified Results

    Tests: 5
    Passed: 5
    Failed: 0

The implemented tests do not modify existing database records.

## Frontend Integration

The React frontend provides the graphical interface for the API.

Frontend repository:

https://github.com/Cielvivona/ciel-music-frontend

Technologies:

- React
- Vite
- React Router
- React Hook Form
- Zod
- CSS

Both the backend and frontend must be running to use the complete application locally.

## External Data Source

MusicBrainz — https://musicbrainz.org

## Author

**Ciel Vivona**

Music Producer & Full Stack Development Student.

Final Academic Project — BIOS, Uruguay, 2026.

Instructor: MajoMaken.
## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the TypeScript development server with automatic reload. |
| `npm run typecheck` | Checks TypeScript types without emitting files. |
| `npm run build` | Compiles TypeScript into the dist directory. |
| `npm start` | Runs the compiled production server. |
| `npm test` | Runs the automated API integration tests. |

For production, run `npm run build` before `npm start`.
