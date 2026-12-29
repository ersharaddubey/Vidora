# Videofoundery security

- Only HTTPS URLs are accepted by link inspection.
- The initial inspector parses URLs locally and does not request user-supplied remote URLs.
- Do not implement arbitrary URL proxying. It creates SSRF risk.
- Do not bypass DRM, paywalls, authentication, private-account controls, or platform restrictions.
- Do not collect social platform passwords, cookies, or session tokens.
- Use official APIs and owner-enabled download endpoints where applicable.
- Apply request size limits, rate limits, strict CORS, and structured error responses.
- Keep API credentials server-side and use environment variables.
- Validate media MIME type, file size, and filename before any future download workflow.
