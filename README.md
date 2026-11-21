# fileuploader

An Odin Project file-uploader app.

## Run locally

1. Copy `.env.example` to `.env` and set any needed environment variables.
2. Install dependencies with `npm install`.
3. Start the app with `npm run dev` (or `npm start`).
4. Open [http://localhost:3000](http://localhost:3000).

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

The Express app currently serves a starter page. Upload handling and other
features can be added as the app is built out.
