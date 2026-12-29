# Videofoundery

Premium dark MERN media utility for direct media URLs and explicitly authorized media integrations.

- **Client:** React 19 + Vite + TypeScript + Tailwind CSS
- **API:** Node.js + Express 5 + TypeScript
- **Database:** MongoDB + Mongoose
- **Scope:** Direct media URLs plus a provider catalog and safe classification for authorized platform integrations.

## Implemented in the current MVP
- Responsive premium dark interface with a Platform Integrations workspace.
- Provider catalog for YouTube, Vimeo, Google Drive, Dropbox and Internet Archive.
- Safe HTTPS platform-link classification endpoint; provider authorization requirements and limitations are shown explicitly.
- HTTPS direct-media URL inspection for MP4, WebM, MOV, M4V, MKV, AVI, MP3, M4A, OGG, FLAC and WAV file paths. This is extension-based recognition, not remote media verification.
- Resolution metadata probe using browser media metadata where the source permits it; unknown metadata is not guessed.
- Browser-streamed downloads with progress, pause, resume, retry and cancel.
- HTTP Range resume when supported; otherwise a resumed attempt restarts from the beginning.
- Recent download activity held only in current-tab memory. Completed files are saved by the browser and are not uploaded to Videofoundery.
- Express API with Helmet, CORS, rate limiting, request validation and local/private IP rejection.
- Optional MongoDB connection and user-preference schema foundation.
- GitHub Actions builds the frontend, runs backend tests and builds the backend on pull requests and main pushes.

## Multi-platform integration status
The platform workspace currently provides provider discovery, authorization guidance and safe URL classification. It does **not** claim that any provider account is connected. OAuth flows, provider API credentials, secure token vault, live account metadata and provider-specific file import remain unimplemented. YouTube Data API is for metadata and is not a general video download API. Vimeo file downloads require owner authorization and API scopes. Google Drive and Dropbox require explicit OAuth consent. Internet Archive item rights must be checked individually.

To activate a provider, configure its official developer application, implement its OAuth authorization-code flow with state/PKCE as appropriate, encrypt refresh tokens at rest, request minimum scopes, verify account ownership/consent, and implement only documented endpoints. Never collect platform passwords.

## Download behavior
Downloads run in the browser and depend on source CORS policy, network stability, available memory and browser behavior. Paused download chunks are held in memory; refreshing or closing the tab loses incomplete chunks. Completed files are saved through the browser download mechanism. This MVP is not yet a native background download service.

## Local setup
Requirements: Node.js 22+, npm, and optionally MongoDB.
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```
API health: http://localhost:4000/api/health
Client: http://localhost:5173

## GitHub testing and hosting
See [docs/GITHUB_TESTING_AND_HOSTING.md](docs/GITHUB_TESTING_AND_HOSTING.md).
- Deploy `client/` to Vercel with Root Directory `client` and set `VITE_API_BASE_URL`.
- Deploy `server/` to Render using the root `render.yaml` Blueprint.
- Configure `CLIENT_ORIGIN` and `MONGODB_URI` in Render. Never commit real environment files or credentials.
- Vercel Preview deployments require connecting the repository to a Vercel project. Render and Vercel projects are not created by GitHub Actions.

## Legal and security boundary
Use Videofoundery only for media you own or are authorized to download. Do not bypass DRM, authentication, private-account controls, paywalls, or platform restrictions. Platform support must use official APIs or owner-authorized download endpoints. The API intentionally does not fetch arbitrary user-supplied URLs or proxy media, preventing an open-SSRF download proxy.

See `docs/ARCHITECTURE.md`, `docs/SECURITY.md` and `docs/DOWNLOAD_ENGINE.md`.
