# Authorized platform integration plan

## Current release

The API exposes:

- `GET /api/v1/integrations` — provider catalog, authorization route, capabilities, limitations and explicit `not-configured` status.
- `POST /api/v1/links/classify` — HTTPS-only hostname classification. It does not fetch the submitted URL or scrape platform pages.

The catalog prioritizes services used in India: ShareChat, Moj, Josh and Chingari, alongside Instagram, Facebook, Threads, Snapchat, X, Pinterest, LinkedIn, Reddit, Discord, WhatsApp and Telegram. YouTube, Vimeo, JioHotstar and Internet Archive remain listed for their respective media workflows. TikTok, Google Drive and Dropbox are not in the current social-platform catalog. A recognized host is only a label for routing; it does not imply an account connection or permission to download.

## Provider boundaries

| Provider | Permitted integration direction | Important boundary |
| --- | --- | --- |
| YouTube | Official Data API for public metadata; creator's own export route | Data API is not a general-purpose video download endpoint. |
| Instagram | Meta Instagram Platform APIs for eligible professional accounts | Requires Meta app approval and explicit owner consent; not a general-purpose downloader. |
| Facebook | Meta Graph API for permitted Page/account workflows | Requires approved permissions and app review; private content is not exposed. |
| Threads | Official Meta Threads API for eligible accounts | Requires approved scopes; no arbitrary public media extraction. |
| Snapchat | Official Snap developer products where available | Private Snaps and chats are not accessible through public links. |
| X | Official X API under the applicable developer access | API access depends on plan and terms; no scraping. |
| Pinterest | Official Pinterest API for authorized accounts | Private boards and restricted content require permission. |
| LinkedIn | Official LinkedIn products and approved scopes | API access is restricted; no profile or media scraping. |
| Reddit | Official Reddit API with an approved application | Respect API terms, subreddit rules and content-owner rights. |
| Discord | OAuth2 and authorized bot workflows | Private server content requires explicit app/bot authorization. |
| WhatsApp | WhatsApp Business Platform for opted-in business messaging; open shared links in WhatsApp | Personal chats and private media are not accessible to Videofoundery. |
| Telegram | Public links and user-added bots using the Bot API | Private chats/channels are not accessible without authorization; Bot API is not a personal-account media API. |
| ShareChat | Public link recognition; official partner/API access only if provided | No assumed general-purpose download API. |
| Moj | Public link recognition; official partner/API access only if provided | No assumed general-purpose download API. |
| Josh | Public link recognition; official partner/API access only if provided | Current app features include live calls/chat; no assumed general-purpose download API. |
| Chingari | Public link recognition; official partner/API access only if provided | No assumed general-purpose download API; respect paid content and creator permissions. |
| JioHotstar | Recognize title links and open the original service | Subscription/DRM-protected streams cannot be downloaded or extracted by Videofoundery. |
| Vimeo | Official API for authorized account metadata and owner-enabled downloadable files | Requires owner authorization and applicable API scopes. |
| Internet Archive | Official metadata/item APIs and files offered by the item | Verify item-level rights and access terms. |

## Important product behavior

- Platform recognition means only that Videofoundery identifies the domain and displays the correct platform name.
- The current catalog does not provide OAuth login, account connection, or platform video downloading.
- The Download button must appear only when the URL is a direct media file that the browser can access and the user has permission to save.
- Never claim a social post can be downloaded just because its domain is recognized.

## Required production work before activating connections

1. Register official developer applications and configure exact redirect URIs.
2. Implement OAuth authorization-code flow with state and PKCE where supported.
3. Store access/refresh tokens encrypted at rest; never expose secrets to the browser.
4. Request minimum scopes and provide disconnect/revoke controls.
5. Verify ownership and permission for every import.
6. Use documented provider APIs only; honor quotas, rate limits, terms and takedown requests.
7. Add provider-specific contract tests with mocked API responses.
8. Add MongoDB models for connected accounts, imported assets, sync cursors and audit events.
9. Add a queue for sync/import jobs and resumable authorized imports only where permitted.
10. Add user-facing consent, retention, deletion and export controls.

No provider is marked connected until the above provider-specific implementation and credential configuration are complete.

## User-facing connection readiness

Instagram shows a Connect action only when its server credentials and MongoDB storage are configured; a connected account is read from the server-side session and encrypted token record. All other providers remain in setup-required state until their provider-specific authorization and media workflows are implemented. Future providers must use authorization-code + state (and PKCE where supported), server-side secret handling, encrypted token storage, expiry/refresh handling, revocation and disconnect controls. Never mark a provider connected based only on a client-side flag. Production deployments should use a same-site frontend/API domain arrangement where possible; browsers may block third-party cookies when the frontend and API are on unrelated registrable domains.


## Implemented connection slice (Instagram professional accounts)

The optional Instagram connection is implemented as a server-side OAuth authorization-code flow for Meta's **Instagram API with Instagram Login** configuration:

- `GET /api/v1/accounts/status` — reports whether this browser session has an account connection and whether server credentials are configured.
- `GET /api/v1/accounts/instagram/start` — creates a short-lived, single-use state record bound to a random HttpOnly browser-session cookie, then redirects to Instagram authorization.
- `GET /api/v1/accounts/instagram/callback` — validates and consumes state, exchanges the code server-side, upgrades to a long-lived token, encrypts it with AES-256-GCM and stores it in MongoDB.
- `GET /api/v1/accounts/instagram/media` — lists media returned by the connected professional account's official API.
- `POST /api/v1/accounts/resolve` — checks a pasted Instagram permalink against the connected account's API media list. Only a matching owner-authorized video can produce a Download action.
- `DELETE /api/v1/accounts/instagram` — removes the locally stored connection.

The shared Home paste-link workflow remains the same. If the link is an Instagram post, Videofoundery checks the connected account's official media library. If the account is not connected or the post is not returned by the API, no download is offered. Direct HTTPS media URLs continue through the existing direct-file path without requiring an account.

### Required server configuration

Set `MONGODB_URI`, `INSTAGRAM_CLIENT_ID`, `INSTAGRAM_CLIENT_SECRET`, `INSTAGRAM_REDIRECT_URI`, and `TOKEN_ENCRYPTION_KEY` as server environment variables. Generate the encryption key with `openssl rand -base64 32`. Never put secrets in Vite variables, the client bundle, Git, or chat. The callback URL must exactly match the redirect URI configured in the Meta developer dashboard. The Instagram app ID/secret are the credentials for the Instagram Login product, not automatically the generic Meta app credentials.

This implementation targets Meta's classic **Instagram API with Instagram Login** / Business Login setup and the `instagram_business_basic` permission. Meta may present different Unified Login configuration for some newer apps; verify the authorization URL, app product, and callback configuration in the actual developer dashboard before enabling it in production. App review, tester roles and account eligibility may also limit access. No credentialed end-to-end test can pass until the owner configures a real Meta developer app and MongoDB.

### Security and current limits

- OAuth state is random, single-use, expires after 10 minutes and is bound to a random HttpOnly browser-session cookie.
- Provider tokens are never returned to the browser; MongoDB stores only AES-256-GCM ciphertext.
- Production session cookies use Secure and SameSite=None for cross-origin deployments; configure frontend/API CORS to the exact frontend origin and serve both over HTTPS.
- Disconnect deletes the stored token record. Users can also revoke app access in Instagram/Meta account settings.
- This first slice lists up to 25 API-returned items and resolves only videos returned by the connected professional account. It does not access personal accounts, arbitrary public posts, private content, stories, or DRM-protected content.
- Token expiry is respected; reconnect is required after expiry in this first release (automatic refresh is not yet implemented).
- All other platform cards remain disabled until a documented provider-specific authorization and media workflow is implemented.
