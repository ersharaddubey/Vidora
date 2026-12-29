# Vidora

Premium dark media utility built with the MERN stack.

- **Client:** React + Vite + TypeScript + Tailwind CSS
- **API:** Node.js + Express + TypeScript
- **Database:** MongoDB + Mongoose
- **Scope:** Direct media URLs and explicitly authorized media integrations only.

## Run locally

### 1. Start MongoDB (optional for the initial link-inspection milestone)

Create local environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 2. Start the API

```bash
cd server
npm install
npm run dev
```

API health: http://localhost:4000/api/health

### 3. Start the client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Client: http://localhost:5173

## Current functionality

- Premium responsive dark Vidora interface.
- URL inspection through the Express API.
- HTTPS-only direct MP4, WebM, MOV and M4V URL recognition.
- Private/local IP host rejection during link inspection.
- Download action for recognized direct media URLs (source server/browser download behavior may vary).
- MongoDB connection configuration and user-preference model foundation.

## Important limitations

This is the first implementation milestone, not a finished universal downloader. It does not yet inspect remote media metadata, measure actual resolution, manage resumable downloads, or integrate social platforms. Those capabilities require separate implementation and testing.

Do not bypass DRM, authentication, private-account controls, or platform restrictions. Use official APIs and owner-authorized download sources only.

## Deployment

- Deploy `client/` to Vercel with `VITE_API_BASE_URL` set to the public API URL.
- Deploy `server/` to Render with `CLIENT_ORIGIN`, `MONGODB_URI`, and `PORT` configured.
- Never commit real environment files or credentials.

See `docs/ARCHITECTURE.md` and `docs/SECURITY.md`.
