# Videofoundery direct media download engine

## Supported direct-file formats

The URL inspector recognizes direct file paths ending in MP4, WebM, MOV, M4V, MKV, AVI, MP3, M4A, OGG, FLAC, or WAV. This is extension-based identification, not proof that a remote URL contains valid media. A source may still reject browser access, require authorization, return an HTML error page, or omit CORS headers.

## Important limitations in this release

- Downloads are fetched by the browser and therefore depend on source CORS policy.
- Download chunks are held in browser memory until the file is saved. Large files can consume substantial memory. Chunk buffers are appended without repeatedly copying the full chunk array, but this does not remove the overall memory requirement.
- Pause/resume is best-effort and only resumes when the source supports HTTP byte ranges. The client accepts HTTP 206 partial responses even when cross-origin policy hides the `Content-Range` header, validates the starting offset when that header is exposed, and restarts cleanly when a server ignores the Range request. In-memory chunks are still lost when the page is refreshed or closed.
- The inspector does not fetch arbitrary user URLs from the server. This avoids turning Videofoundery into an open SSRF proxy.
- A recognized social-platform URL is not a direct media file. It will not display a Download action unless a separate official, owner-authorized provider integration supplies a permitted downloadable file URL.

## Next engineering requirements

A production-grade engine should move transfers to durable, disk-backed workers with bounded concurrency, persisted job state, range validation, checksums, safe filename handling, quotas, and authenticated ownership. Those capabilities are not claimed by this browser-based release. Download history is browser-local metadata only; storage quota failures are handled without crashing the app.
