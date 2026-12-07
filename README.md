# 147_API_Deployment

REST API for managing **Penulis**, **Genre**, and **Komik** (with relational associations and JWT authentication), built with Express.js and Sequelize ORM and configured for deployment on **Vercel** with **Supabase PostgreSQL**.

## Tech Stack

- **Runtime:** Node.js (CommonJS)
- **Framework:** Express.js v5
- **ORM & Database:** Sequelize + PostgreSQL (`pg`, `pg-hstore`)
- **Authentication:** JSON Web Token (`jsonwebtoken`) + `bcrypt`
- **Deployment:** Vercel + Supabase Storage Integration

## Environment Variables

### Production (Vercel)

Set these variables in the Vercel Project Settings / Import screen:

| Variable | Description | Example |
| --- | --- | --- |
| `POSTGRES_URL` | PostgreSQL connection URL from Vercel Supabase Storage | `postgres://...` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `mysupersecret123` |
| `JWT_EXPIRES` | JWT expiration duration | `1d` |

### Local Development

Copy `.env.example` to `.env` and fill in your local PostgreSQL credentials (`DB_USER`, `DB_PASS`, `DB_DATABASE`, `DB_HOST`, `DB_PORT`, `DB_DIALECT`, `JWT_SECRET`, `JWT_EXPIRES`).

## API Endpoints

### Public Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check & endpoint list |
| `POST` | `/api/register` | Register a new Penulis |
| `POST` | `/api/login` | Login and obtain Bearer JWT token |

### Protected Endpoints (`Authorization: Bearer <token>`)

- **Penulis:**
  - `GET /api/penulis`
  - `GET /api/penulis/:id`
  - `PUT /api/penulis/:id`
  - `DELETE /api/penulis/:id`
- **Genre:**
  - `GET /api/genre`
  - `GET /api/genre/:id`
  - `POST /api/genre`
  - `PUT /api/genre/:id`
  - `DELETE /api/genre/:id`
- **Komik:**
  - `GET /api/komik`
  - `GET /api/komik/:id`
  - `POST /api/komik`
  - `PUT /api/komik/:id`
  - `DELETE /api/komik/:id`

---

## Deployment & Testing Screenshots (Practical 10)

### 1. Vercel Dashboard Page
> Add your Vercel Deployment Overview screenshot here (e.g., `![Vercel Dashboard](screenshots/vercel-dashboard.png)`).

### 2. Postman API Test (Vercel URL)
> Add your Postman test screenshot hitting the live Vercel API endpoint (e.g., `https://<your-app>.vercel.app/api/komik`) here (e.g., `![Postman Test](screenshots/postman-test.png)`).
