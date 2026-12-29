# Authorized platform integration plan

## Current release

The API exposes:

- `GET /api/v1/integrations` — provider catalog, authorization route, capabilities, limitations and explicit `not-configured` status.
- `POST /api/v1/links/classify` — HTTPS-only hostname classification. It does not fetch the submitted URL or scrape platform pages.

Catalog providers: YouTube, Instagram, Facebook, TikTok, WhatsApp, Telegram, ShareChat, Moj, Josh, JioHotstar, Vimeo, Google Drive, Dropbox and Internet Archive. India-focused providers are included for link recognition; recognition does not imply an account connection or permission to download. The link classifier identifies provider domains only; recognition does not imply an active account connection.

## Provider boundaries

| Provider | Permitted integration direction | Important boundary |
| --- | --- | --- |
| YouTube | Official Data API for public metadata; creator's own export route | Data API is not a general-purpose video download endpoint. |
| Instagram | Meta Instagram Platform APIs for eligible professional accounts | Requires Meta app approval and explicit owner consent; not a general-purpose downloader. |
| Facebook | Meta Graph API for permitted Page/account workflows | Requires approved permissions and app review; private content is not exposed. |
| TikTok | TikTok for Developers APIs and approved OAuth scopes | Access depends on product approval; no scraping or stream extraction. |
| WhatsApp | WhatsApp Business Platform for opted-in business messaging; open shared links in WhatsApp | Personal chats and private media are not accessible to Videofoundery. |
| Telegram | Public links and user-added bots using the Bot API | Private chats/channels are not accessible without authorization; Bot API is not a personal-account media API. |
| ShareChat | Public link recognition; official partner/API access only if provided | No assumed general-purpose download API. |
| Moj | Public link recognition; official partner/API access only if provided | No assumed general-purpose download API. |
| Josh | Public link recognition; official partner/API access only if provided | No assumed general-purpose download API. |
| JioHotstar | Recognize title links and open the original service | Subscription/DRM-protected streams cannot be downloaded or extracted by Videofoundery. |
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


## User-facing connection readiness

The web client now classifies known social URLs before presenting direct-file download actions. Platform cards show an explicit setup-required state until provider OAuth is implemented and configured. A future connection release must add provider-specific authorization-code + state/PKCE handling, authenticated Videofoundery users, encrypted token storage, token refresh, revocation and account-disconnect controls. Never mark a provider connected based only on a client-side flag.
