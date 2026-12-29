# Zero-storage privacy model

## Product rule

Videofoundery is a link inspection and browser-download utility, not a file-hosting service.

- Downloaded video/audio files are never uploaded to Videofoundery's API or stored on Videofoundery-controlled disks, object storage, or MongoDB.
- The browser requests the permitted media URL and saves the resulting file to the user's device using the browser download mechanism.
- Download activity and progress are held in client memory for the current tab only. They are not written to localStorage, IndexedDB, cookies, or a Videofoundery account.
- Closing or refreshing the tab clears the visible download activity and any incomplete in-memory chunks. A completed file already saved by the browser remains on the user's device.
- The API may process a submitted URL for classification/inspection and may emit ordinary operational/security logs. Deployments must avoid logging full query-string URLs because they can contain access tokens.
- Videofoundery must not add server-side media proxying, temporary file retention, or cloud backups as a shortcut around browser CORS. Provider-specific downloads must use documented, authorized provider APIs.

## Important browser limitation

Direct browser downloads depend on the source allowing cross-origin access (CORS). The current chunk-to-Blob path temporarily holds the downloaded file in browser memory before triggering the save dialog, so very large files can consume substantial device memory. This is not server storage, but a future File System Access API implementation can stream directly to a user-selected file on supported browsers, with a normal browser-download fallback elsewhere.

## Deployment checklist

- Do not configure media buckets, upload endpoints, or server-side download directories.
- Do not persist submitted media URLs in application logs or analytics.
- Keep rate limits and security logs minimal and time-limited.
- Explain that browser history/downloads may still be recorded by the user's own browser or operating system.
