# Videofoundery architecture

## Product
Videofoundery is a premium dark, responsive media utility. It supports direct media URLs and explicitly authorized integrations. It does not scrape protected platforms, bypass DRM, access private content, or collect login cookies.

## Stack
- Frontend: React, Vite, TypeScript, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: MongoDB via Mongoose (introduced for persistence)
- Validation: Zod
- HTTP: native fetch on server; browser downloads direct from approved URLs where possible

## Monorepo
- `client/`: React application
- `server/`: Express API
- `docs/`: architecture and security notes

## Initial API
- GET /api/health
- POST /api/v1/links/inspect
  - validates HTTPS URL
  - rejects local/private hosts and unsupported schemes
  - recognizes direct media file extensions only
  - returns a safe status; it does not fetch arbitrary remote content

## Download model
For direct, authorized MP4/WebM URLs, the browser can download from the source if CORS and server headers allow it. A future server proxy must use strict hostname allowlists, DNS/IP checks on every redirect, byte limits, content-type checks, and timeouts to prevent SSRF and abuse.

## Database
MongoDB is optional in the first milestone. Add persistence only for user preferences and download metadata; do not store downloaded media by default.

## Deployment
Deploy `client` to Vercel and `server` to Render. Configure `VITE_API_BASE_URL` in the client and `CLIENT_ORIGIN`, `MONGODB_URI`, and `PORT` on the server. Never commit secrets.
