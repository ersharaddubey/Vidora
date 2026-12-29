# Vidora

Premium dark MERN media utility for direct media URLs and explicitly authorized media integrations.

- **Client:** React 19 + Vite + TypeScript + Tailwind CSS
- **API:** Node.js + Express 5 + TypeScript
- **Database:** MongoDB + Mongoose
- **Scope:** Direct MP4, WebM, MOV and M4V media URLs in the current MVP.

## Implemented in the current MVP

- Responsive premium dark interface.
- HTTPS direct-media URL inspection.
- Resolution metadata probe using browser media metadata where the source permits it.
- Resolution labels based on actual detected dimensions (2160p/4K, 1440p, 1080p, 720p or source pixel height). If metadata is unavailable, Vidora reports it as unknown rather than guessing.
- Browser-streamed downloads with progress, pause, resume, retry and cancel.
- HTTP Range resume when the source supports partial content. If it does not, a resumed attempt restarts from the beginning.
- Download history and completed library stored in this browser's localStorage.
- Express API with Helmet, CORS, rate limiting, request validation and local/private IP rejection.
- Optional MongoDB connection and user-preference schema foundation.
- GitHub Actions workflow to build the frontend and backend on pushes and pull requests.

## Important download behavior

Downloads run in the browser and depend on source CORS policy, network stability, available memory and browser behavior. Paused download chunks are held in memory; refreshing or closing the tab loses incomplete chunks. Completed files are saved through the browser download mechanism. This MVP is not yet a native background download service.

The resolution probe reads the media element's metadata. It cannot enumerate alternate quality tracks or guarantee that a URL exposes every available rendition. 4K is shown only when the browser reports at least 2160 vertical pixels. No upscaling is performed.

## Local setup

Requirements: Node.js 22+, npm, and optionally MongoDB.

Create local environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Terminal 1 — API:

```bash
cd server
npm install
npm run dev
```

API health: http://localhost:4000/api/health

Terminal 2 — frontend:

```bash
cd client
npm install
npm run dev
```

Client: http://localhost:5173

Production builds:

```bash
cd client && npm install && npm run build
cd ../server && npm install && npm run build
```

## Deployment

- Deploy `client/` to Vercel. Set `VITE_API_BASE_URL` to the public API URL.
- Deploy `server/` to Render. Set `CLIENT_ORIGIN`, `MONGODB_URI`, and `PORT`.
- Never commit real environment files or credentials.

## Legal and security boundary

Use Vidora only for media you own or are authorized to download. Do not bypass DRM, authentication, private-account controls, paywalls, or platform restrictions. Platform support must use official APIs or owner-authorized download endpoints. The API intentionally does not fetch arbitrary user-supplied URLs or proxy media, preventing an open-SSRF download proxy.

See `docs/ARCHITECTURE.md` and `docs/SECURITY.md`.
