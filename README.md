# fileuploader

An authenticated file-uploader app with per-user folders, file details, and
downloads.

## Run locally

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to a PostgreSQL connection string.
3. Replace `SECRET_SESSION` with a long, random secret.
4. Install dependencies with `npm install`.
5. Generate the Prisma client with `npx prisma generate`.
6. Apply migrations with `npx prisma migrate deploy`.
7. Start the app with `npm run dev` (or `npm start`).
8. Open [http://localhost:3000](http://localhost:3000).

Uploads are limited to 2 MiB per file. Run tests with `npm test`.

## Project structure

```text
src/
  app.js
  server.js
  config/
  controllers/
  middleware/
  routes/
  services/
  views/
public/
  css/
uploads/
tests/
```

The Express app uses controllers for request handling, Prisma for persistence,
and EJS for server-rendered pages.
