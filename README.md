# Express + Sequelize Auth (PostgreSQL)

Authentication and role-based authorization API built with:

- Express.js
- Sequelize + PostgreSQL
- JWT auth
- Sequelize migrations and seeders

## Roles included

- `user`
- `pharmacy`
- `superadmin`
- `admin`
- `manger`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
cp .env.example .env
```

3. Update database credentials in `.env`.

4. Start PostgreSQL + Adminer:

```bash
docker compose up -d
```

Adminer URL: `http://localhost:8080`

Adminer login values:
- System: `PostgreSQL`
- Server: `postgres` (or `localhost` if you open Adminer outside Docker networking)
- Username: value of `DB_USER`
- Password: value of `DB_PASSWORD`
- Database: value of `DB_NAME`

5. Run migrations:

```bash
npm run db:migrate
```

6. Run seeders:

```bash
npm run db:seed
```

7. Start server:

```bash
npm run dev
```

## API Endpoints

Base URL: `http://localhost:3000/api`

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me` (Bearer token required)
- `GET /auth/admin-only` (roles: `admin`, `superadmin`)
- `GET /auth/pharmacy-only` (role: `pharmacy`)

## Sample Requests

Register:

```bash
curl -X POST http://localhost:3000/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{
    "fullName":"John Doe",
    "email":"john@example.com",
    "password":"Secret123!",
    "roleName":"user"
  }'
```

Login:

```bash
curl -X POST http://localhost:3000/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{
    "email":"superadmin@example.com",
    "password":"SuperAdmin@123"
  }'
```
