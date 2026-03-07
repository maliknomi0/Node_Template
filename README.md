# Express + Sequelize Auth RBAC API

Production-ready Node.js auth boilerplate using Express, Sequelize, PostgreSQL, JWT, migrations, and seeders.

## Use Cases

- Bootstrap any backend that needs JWT authentication and role-based access control (RBAC).
- Use as a starter template for admin panels, B2B portals, and internal tools.
- Extend for multi-role SaaS applications with protected routes.
- Run in local dev quickly with Dockerized PostgreSQL + Adminer.

## Features

- JWT-based register/login flow.
- Role-based route authorization middleware.
- Sequelize models, migrations, and seeders.
- Pre-seeded roles: `user`, `admin`, `manager`, `superadmin`.
- Pre-seeded superadmin user (configurable via env vars).
- Consistent JSON response and central error handling.
- PostgreSQL + Adminer local stack via Docker Compose.

## Architecture

### Request Flow

1. `routes` receive HTTP request.
2. `controllers` validate/forward payloads to services.
3. `services` run business logic (hash password, create user, issue token).
4. `models` persist/retrieve data from PostgreSQL via Sequelize.
5. `middleware` authenticates token and authorizes role.
6. global error handler returns normalized error response.

### Layered Structure

```text
src/
  app.js                 # Express app + middleware + global error handler
  server.js              # Bootstraps DB connection and starts HTTP server
  config/
    database.js          # Runtime DB config for Sequelize instance
  controllers/
    auth.controller.js   # HTTP handlers for auth endpoints
  middleware/
    auth.middleware.js   # authenticate() and authorize()
  models/
    index.js             # Sequelize init + associations
    user.model.js
    role.model.js
  routes/
    index.js             # /health + mounts /auth
    auth.routes.js
  services/
    auth.service.js      # register/login business logic
  utils/
    jwt.js               # sign/verify JWT
    errors.js            # typed HTTP errors
```

## Roles and Access Matrix

| Role | Can register | `/auth/me` | `/auth/manager-only` | `/auth/admin-only` |
| --- | --- | --- | --- | --- |
| `user` | Yes | Yes | No | No |
| `manager` | Yes | Yes | Yes | No |
| `admin` | Yes | Yes | No | Yes |
| `superadmin` | Yes | Yes | No | Yes |

## Local Setup

1. Install dependencies.

```bash
npm install
```

2. Create env file.

```bash
cp .env.example .env
```

3. Start PostgreSQL + Adminer.

```bash
docker compose up -d
```

4. Run migrations and seeders.

```bash
npm run db:migrate
npm run db:seed
```

5. Start API server.

```bash
npm run dev
```

6. Health check.

```bash
curl http://localhost:3000/api/health
```

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `3000` | API port. |
| `NODE_ENV` | No | `development` | Runtime mode (`development`, `test`, `production`). |
| `DB_HOST` | Yes | `127.0.0.1` | PostgreSQL host. |
| `DB_PORT` | No | `5432` | PostgreSQL port. |
| `DB_NAME` | Yes | `auth_db` | Database name. |
| `DB_USER` | Yes | `postgres` | Database username. |
| `DB_PASSWORD` | Yes | `postgres` | Database password. |
| `JWT_SECRET` | Yes | none | Secret used to sign/verify JWT. Use a long random value in production. |
| `JWT_EXPIRES_IN` | No | `1d` | Token TTL (e.g. `15m`, `1d`). |
| `SEED_SUPERADMIN_EMAIL` | No | `superadmin@example.com` | Seeded superadmin email. |
| `SEED_SUPERADMIN_PASSWORD` | No | `SuperAdmin@123` | Seeded superadmin password. Change for production. |
| `SEED_SUPERADMIN_NAME` | No | `Default SuperAdmin` | Seeded superadmin full name. |

## API Endpoints

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Health check endpoint. |
| `POST` | `/auth/register` | No | Register new user and return access token. |
| `POST` | `/auth/login` | No | Login existing user and return access token. |
| `GET` | `/auth/me` | Bearer JWT | Current authenticated user profile. |
| `GET` | `/auth/manager-only` | Bearer JWT (`manager`) | Manager-only protected route. |
| `GET` | `/auth/admin-only` | Bearer JWT (`admin` or `superadmin`) | Admin-only protected route. |

## Sample Requests and Responses

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "Secret123!",
    "roleName": "user"
  }'
```

```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 2,
      "fullName": "John Doe",
      "email": "john@example.com",
      "roleId": 1,
      "role": "user",
      "isActive": true,
      "createdAt": "2026-03-07T10:00:00.000Z",
      "updatedAt": "2026-03-07T10:00:00.000Z"
    }
  }
}
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@example.com",
    "password": "SuperAdmin@123"
  }'
```

```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "fullName": "Default SuperAdmin",
      "email": "superadmin@example.com",
      "roleId": 4,
      "role": "superadmin",
      "isActive": true,
      "createdAt": "2026-03-07T09:00:00.000Z",
      "updatedAt": "2026-03-07T09:00:00.000Z"
    }
  }
}
```

### Me (Authenticated)

```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

```json
{
  "status": "success",
  "data": {
    "id": 1,
    "fullName": "Default SuperAdmin",
    "email": "superadmin@example.com",
    "roleId": 4,
    "role": "superadmin",
    "isActive": true,
    "createdAt": "2026-03-07T09:00:00.000Z",
    "updatedAt": "2026-03-07T09:00:00.000Z"
  }
}
```

### Common Error Responses

```json
{
  "status": "error",
  "message": "Bearer token is required"
}
```

```json
{
  "status": "error",
  "message": "Insufficient permissions"
}
```

## Postman Collection

Ready-to-import collection file:

- `postman/express-sequelize-auth-rbac.postman_collection.json`

How to use:

1. Import the collection into Postman.
2. Set `baseUrl` variable (default: `http://localhost:3000/api`).
3. Run `Auth > Login` request first.
4. Collection test script will auto-save JWT in `token`.
5. Run protected routes (`/auth/me`, `/auth/admin-only`, `/auth/manager-only`).

## Database and Seed Data

- `roles` table is seeded by `20260227000300-seed-roles.js`.
- `users` table has foreign key `role_id -> roles.id`.
- `20260227000400-seed-superadmin.js` creates a superadmin user from env vars.

## Production Deployment

This repository includes Docker Compose for local PostgreSQL only. For production API deployment:

1. Provision PostgreSQL (managed or self-hosted).
2. Set production env vars (`NODE_ENV=production`, secure `JWT_SECRET`, strong DB creds).
3. Install dependencies:

```bash
npm ci --omit=dev
```

4. Run migrations and seed required data:

```bash
npm run db:migrate
npm run db:seed
```

5. Start the app with a process manager (recommended PM2):

```bash
npm install -g pm2
pm2 start src/server.js --name auth-api
pm2 save
```

6. Put Nginx or cloud load balancer in front of Node.js.
7. Enforce HTTPS and limit CORS at gateway/reverse proxy level.
8. Add monitoring and log aggregation.

## Useful Commands

```bash
npm run dev
npm run db:migrate
npm run db:migrate:undo
npm run db:seed
npm run db:seed:undo
```
