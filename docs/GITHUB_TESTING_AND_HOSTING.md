# GitHub testing and hosting

## Automated testing
GitHub Actions runs on pull requests targeting `main`, pushes to `main`, and manual dispatches. It installs frontend dependencies and runs the TypeScript/Vite production build; independently installs backend dependencies, runs Vitest, and builds the backend. The frontend `client/dist` output is uploaded as a short-lived Actions artifact. A green workflow confirms these checks only; it does not prove real-provider OAuth or production deployment.

## Frontend preview on Vercel
1. Import `ersharaddubey/videofoundery` in Vercel and connect the GitHub repository.
2. Set Root Directory to `client`.
3. Set Build Command to `npm run build` and Output Directory to `dist`.
4. Add `VITE_API_BASE_URL` with the public Render API URL. This is public client configuration, not a secret.
5. Enable Git deployments. Vercel then creates PR preview deployments and production deployments for the configured production branch.

The `client/vercel.json` rewrite supports client-side routes on refresh.

## Backend on Render
The root `render.yaml` is a Render Blueprint. Create a new Blueprint deployment from this repository and provide `CLIENT_ORIGIN` (the exact Vercel production origin, without a trailing slash) and `MONGODB_URI` if persistence is enabled. Render supplies `PORT`; the health check is `/api/health`.

For Vercel preview URLs, configure API CORS to allow the relevant preview origin(s), or use a controlled preview API service. Do not use wildcard CORS with credentialed OAuth sessions.

## Credentials and deployment status
Never commit provider secrets, database passwords, access tokens, or deployment tokens. Add them through hosting-provider environment settings. Provider callback URLs must use the deployed API origin and the exact callback path implemented by the provider integration.

Adding these files does not create Vercel or Render projects. The repository owner must authorize the repository in each provider and configure environment variables. GitHub Actions testing works independently of hosting accounts.
