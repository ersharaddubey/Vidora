# Authorized platform integration plan

## Current release

The API exposes:

- `GET /api/v1/integrations` — provider catalog, authorization route, capabilities, limitations and explicit `not-configured` status.
- `POST /api/v1/links/classify` — HTTPS-only hostname classification. It does not fetch the submitted URL or scrape platform pages.

Catalog providers: YouTube, Vimeo, Google Drive, Dropbox and Internet Archive.

## Provider boundaries

| Provider | Permitted integration direction | Important boundary |
| --- | --- | --- |
| YouTube | Official Data API for public metadata; creator's own export route | Data API is not a general-purpose video download endpoint. |
| Vimeo | Official API for authorized account metadata and owner-enabled downloadable files | Requires owner authorization and applicable API scopes. |
| Google Drive | Drive API for files accessible to the OAuth-connected account | Requires explicit OAuth consent and file permissions. |
| Dropbox | Dropbox API for files accessible to the OAuth-connected account | Requires explicit OAuth consent and file permissions. |
| Internet Archive | Official metadata/item APIs and files offered by the item | Verify item-level rights and access terms. |

## Required production work before activating connections

1. Register official developer applications and configure exact redirect URIs.
2. Implement OAuth authorization-code flow with state and PKCE where supported.
3. Store access/refresh tokens encrypted at rest; never expose secrets to the browser.
4. Request minimum scopes and provide disconnect/revoke controls.
5. Verify ownership and permission for every import.
6. Use documented provider APIs only; honor quotas, rate limits, terms and takedown requests.
7. Add provider-specific contract tests with mocked API responses.
8. Add MongoDB models for connected accounts, imported assets, sync cursors and audit events.
9. Add a queue for sync/import jobs and resumable storage for large authorized files.
10. Add user-facing consent, retention, deletion and export controls.

No provider is marked connected until the above provider-specific implementation and credential configuration are complete.
