import { Router, type Request, type Response } from "express";
import mongoose, { Schema } from "mongoose";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { z } from "zod";

type Provider = "instagram";
type OAuthConnectionDocument = {
  sessionHash: string; provider: Provider; providerUserId: string; username: string;
  encryptedToken: string; tokenExpiresAt: Date; createdAt: Date; updatedAt: Date;
};
const connectionSchema = new Schema<OAuthConnectionDocument>({
  sessionHash: { type: String, required: true, index: true },
  provider: { type: String, required: true, enum: ["instagram"] },
  providerUserId: { type: String, required: true },
  username: { type: String, required: true },
  encryptedToken: { type: String, required: true },
  tokenExpiresAt: { type: Date, required: true },
}, { timestamps: true });
connectionSchema.index({ sessionHash: 1, provider: 1 }, { unique: true });
const Connection = mongoose.models.OAuthConnection ?? mongoose.model<OAuthConnectionDocument>("OAuthConnection", connectionSchema);

type OAuthStateDocument = { stateHash: string; sessionHash: string; expiresAt: Date };
const stateSchema = new Schema<OAuthStateDocument>({
  stateHash: { type: String, required: true, unique: true },
  sessionHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});
const OAuthState = mongoose.models.OAuthState ?? mongoose.model<OAuthStateDocument>("OAuthState", stateSchema);

const sessionCookie = "vf_account_session";
const authorizationEndpoint = "https://www.instagram.com/oauth/authorize";
const tokenEndpoint = "https://api.instagram.com/oauth/access_token";
const graphBase = "https://graph.instagram.com";

function hash(value: string): string { return createHash("sha256").update(value).digest("hex"); }
function getSessionHash(req: Request, res: Response): string {
  const cookie = req.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(sessionCookie + "="));
  let sessionId = cookie?.slice(sessionCookie.length + 1);
  if (!sessionId || !/^[a-f0-9]{64}$/.test(sessionId)) {
    sessionId = randomBytes(32).toString("hex");
    const secure = process.env.NODE_ENV === "production" ? "; Secure; SameSite=None" : "; SameSite=Lax";
    res.append("Set-Cookie", `${sessionCookie}=${sessionId}; HttpOnly${secure}; Path=/; Max-Age=2592000`);
  }
  return hash(sessionId);
}
function encryptionKey(): Buffer {
  const key = Buffer.from(process.env.TOKEN_ENCRYPTION_KEY ?? "", "base64");
  if (key.length !== 32) throw new Error("TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  return key;
}
export function encryptAccessToken(token: string, key = encryptionKey()): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString("base64url")).join(".");
}
export function decryptAccessToken(payload: string, key = encryptionKey()): string {
  const [ivPart, tagPart, dataPart] = payload.split(".");
  if (!ivPart || !tagPart || !dataPart) throw new Error("Invalid encrypted token payload.");
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(ivPart, "base64url"));
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(dataPart, "base64url")), decipher.final()]).toString("utf8");
}
function configuration() {
  return {
    clientId: process.env.INSTAGRAM_CLIENT_ID ?? "",
    clientSecret: process.env.INSTAGRAM_CLIENT_SECRET ?? "",
    redirectUri: process.env.INSTAGRAM_REDIRECT_URI ?? "",
    configured: Boolean(process.env.INSTAGRAM_CLIENT_ID && process.env.INSTAGRAM_CLIENT_SECRET &&
      process.env.INSTAGRAM_REDIRECT_URI && process.env.TOKEN_ENCRYPTION_KEY),
  };
}
async function fetchJson(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(12_000) });
  const data = await response.json() as Record<string, unknown>;
  if (!response.ok) throw new Error(typeof data.error_message === "string" ? data.error_message : "Instagram API request failed.");
  return data;
}
export function createInstagramAccountRouter(): Router {
  const router = Router();
  router.use((req, res, next) => { res.locals.sessionHash = getSessionHash(req, res); next(); });

  router.get("/status", async (_req, res) => {
    const config = configuration();
    if (mongoose.connection.readyState !== 1) return res.json({ configured: false, connected: false, reason: "MongoDB is required for secure account storage." });
    const account = await Connection.findOne({ sessionHash: res.locals.sessionHash, provider: "instagram" }).lean() as unknown as Pick<OAuthConnectionDocument, "username" | "tokenExpiresAt" | "encryptedToken"> | null;
    const expired = Boolean(account && account.tokenExpiresAt <= new Date());
    return res.json({ configured: config.configured, connected: Boolean(account), expired, username: account?.username ?? null, provider: "instagram",
      reason: !config.configured ? "Instagram developer credentials and token encryption key are not configured." : expired ? "Instagram authorization expired. Reconnect your account." : null });
  });

  router.get("/instagram/start", async (_req, res) => {
    const config = configuration();
    if (!config.configured) return res.status(503).send("Instagram connection is not configured. Add the required server environment variables.");
    if (mongoose.connection.readyState !== 1) return res.status(503).send("Secure account storage is unavailable. Configure MongoDB first.");
    try { encryptionKey(); } catch { return res.status(503).send("Token encryption is not configured correctly."); }
    const sessionHash = res.locals.sessionHash as string;
    const state = randomBytes(32).toString("base64url");
    await OAuthState.create({ stateHash: hash(state), sessionHash, expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
    const params = new URLSearchParams({
      enable_fb_login: "0", force_reauth: "true", client_id: config.clientId,
      redirect_uri: config.redirectUri, response_type: "code", scope: "instagram_business_basic", state,
    });
    return res.redirect(302, `${authorizationEndpoint}?${params.toString()}`);
  });

  router.get("/instagram/callback", async (req, res) => {
    const config = configuration();
    const frontend = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";
    const fail = (reason: string) => res.redirect(302, `${frontend}/?instagram_connection=error&reason=${encodeURIComponent(reason)}`);
    if (typeof req.query.error === "string") return fail("Instagram authorization was cancelled or denied.");
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    if (!code || !state || !config.configured || mongoose.connection.readyState !== 1) return fail("The authorization response could not be verified.");
    try {
      const sessionHash = res.locals.sessionHash as string;
      const stateRecord = await OAuthState.findOneAndDelete({ stateHash: hash(state), sessionHash, expiresAt: { $gt: new Date() } }).lean();
      if (!stateRecord) return fail("The authorization state expired or did not match this browser session.");
      const body = new FormData();
      body.set("client_id", config.clientId);
      body.set("client_secret", config.clientSecret);
      body.set("grant_type", "authorization_code");
      body.set("redirect_uri", config.redirectUri);
      body.set("code", code);
      const shortResponse = await fetchJson(tokenEndpoint, { method: "POST", body });
      const shortToken = (Array.isArray(shortResponse.data) ? shortResponse.data[0] : shortResponse) as Record<string, unknown>;
      const accessToken = String(shortToken.access_token ?? "");
      if (!accessToken) return fail("Instagram did not return an access token.");
      const longToken = await fetchJson(`${graphBase}/access_token?${new URLSearchParams({
        grant_type: "ig_exchange_token", client_secret: config.clientSecret, access_token: accessToken,
      })}`);
      const longAccessToken = String(longToken.access_token ?? accessToken);
      const expiresIn = Number(longToken.expires_in ?? shortToken.expires_in ?? 3600);
      const profile = await fetchJson(`${graphBase}/me?${new URLSearchParams({ fields: "user_id,username", access_token: longAccessToken })}`);
      const userId = String(profile.user_id ?? profile.id ?? shortToken.user_id ?? "");
      const username = String(profile.username ?? "Instagram account");
      if (!userId) return fail("Instagram did not return an account identifier.");
      await Connection.findOneAndUpdate({ sessionHash, provider: "instagram" }, {
        sessionHash, provider: "instagram", providerUserId: userId, username,
        encryptedToken: encryptAccessToken(longAccessToken),
        tokenExpiresAt: new Date(Date.now() + Math.max(60, expiresIn) * 1000),
      }, { upsert: true, new: true, setDefaultsOnInsert: true });
      return res.redirect(302, `${frontend}/?instagram_connection=connected`);
    } catch { return fail("Instagram connection failed. Check the server configuration and try again."); }
  });

  router.get("/instagram/media", async (_req, res) => {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: "Account storage is unavailable." });
    const account = await Connection.findOne({ sessionHash: res.locals.sessionHash, provider: "instagram" }).lean() as unknown as Pick<OAuthConnectionDocument, "username" | "tokenExpiresAt" | "encryptedToken"> | null;
    if (!account) return res.status(401).json({ error: "Connect your Instagram professional account first." });
    if (account.tokenExpiresAt <= new Date()) return res.status(401).json({ error: "Instagram authorization expired. Reconnect your account." });
    try {
      const token = decryptAccessToken(account.encryptedToken);
      const data = await fetchJson(`${graphBase}/me/media?${new URLSearchParams({ fields: "id,caption,media_type,media_url,permalink,timestamp,thumbnail_url", limit: "25", access_token: token })}`);
      const media = Array.isArray(data.data) ? data.data : [];
      return res.json({ items: media.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object")).map((item) => ({
        id: String(item.id ?? ""), caption: String(item.caption ?? ""), mediaType: String(item.media_type ?? ""),
        mediaUrl: typeof item.media_url === "string" ? item.media_url : null,
        permalink: typeof item.permalink === "string" ? item.permalink : null,
        timestamp: typeof item.timestamp === "string" ? item.timestamp : null,
      })) });
    } catch { return res.status(502).json({ error: "Could not retrieve authorized Instagram media." }); }
  });

  router.delete("/instagram", async (_req, res) => {
    await Connection.deleteOne({ sessionHash: res.locals.sessionHash, provider: "instagram" });
    return res.json({ disconnected: true });
  });

  router.post("/resolve", async (req, res) => {
    const parsed = z.object({ url: z.string().url().max(2048) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ supported: false, message: "Enter a valid Instagram post URL." });
    let url: URL;
    try { url = new URL(parsed.data.url); } catch { return res.status(400).json({ supported: false, message: "Invalid URL." }); }
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (url.protocol !== "https:" || !(host === "instagram.com" || host.endsWith(".instagram.com"))) {
      return res.status(400).json({ supported: false, message: "Only Instagram HTTPS post links can be resolved here." });
    }
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ supported: false, message: "Account storage is unavailable." });
    const account = await Connection.findOne({ sessionHash: res.locals.sessionHash, provider: "instagram" }).lean() as unknown as Pick<OAuthConnectionDocument, "username" | "tokenExpiresAt" | "encryptedToken"> | null;
    if (!account) return res.status(401).json({ supported: false, message: "Instagram account is not connected. Connect your professional account or use a direct media URL." });
    if (account.tokenExpiresAt <= new Date()) return res.status(401).json({ supported: false, message: "Instagram authorization expired. Reconnect your account." });
    try {
      const token = decryptAccessToken(account.encryptedToken);
      const data = await fetchJson(`${graphBase}/me/media?${new URLSearchParams({ fields: "id,media_type,media_url,permalink,timestamp", limit: "100", access_token: token })}`);
      const target = new URL(parsed.data.url); target.search = "";
      const items = Array.isArray(data.data) ? data.data : [];
      const match = items.find((item) => {
        if (!item || typeof item !== "object") return false;
        const permalink = (item as Record<string, unknown>).permalink;
        if (typeof permalink !== "string") return false;
        const candidate = new URL(permalink); candidate.search = "";
        return candidate.toString().replace(/\/$/, "") === target.toString().replace(/\/$/, "");
      }) as Record<string, unknown> | undefined;
      if (!match || typeof match.media_url !== "string" || match.media_type !== "VIDEO") {
        return res.json({ supported: false, message: "This post is not available as an owner-authorized video in the connected account's API library. No download is offered." });
      }
      return res.json({ supported: true, kind: "authorized-account-media", format: "mp4", downloadUrl: match.media_url,
        message: "Found in your connected Instagram professional account. The browser will save the owner-authorized media to your device." });
    } catch { return res.status(502).json({ supported: false, message: "Instagram could not verify this post through the connected account." }); }
  });
  return router;
}
