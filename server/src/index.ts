import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { isIP } from "node:net";
import { z } from "zod";
import { matchPlatform, platformCatalog } from "./platformCatalog.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: "16kb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: "draft-8", legacyHeaders: false }));

app.get("/api/v1/integrations", (_req, res) => {
  res.json({
    integrations: platformCatalog,
    note: "Catalog entries describe supported authorization paths. Provider OAuth credentials and live account connections are not configured in this build.",
  });
});

app.post("/api/v1/links/classify", (req, res) => {
  const parsed = inspectSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please provide a valid URL." });

  let url: URL;
  try { url = new URL(parsed.data.url); }
  catch { return res.status(400).json({ error: "Invalid URL." }); }

  if (url.protocol !== "https:") return res.status(400).json({ error: "Only HTTPS links are supported." });
  const hostname = url.hostname.toLowerCase().replace(/^\\[|\\]$/g, "");
  if (blockedHosts.has(hostname) || isPrivateIp(hostname) || hostname.endsWith(".local") || hostname.endsWith(".internal")) {
    return res.status(400).json({ error: "This host is not allowed." });
  }

  const platform = matchPlatform(hostname);
  if (!platform) return res.json({ recognized: false, authorizedIntegrationAvailable: false, message: "No platform adapter is registered for this host. A direct media URL can still be inspected separately." });
  return res.json({
    recognized: true,
    platform: platform.id,
    name: platform.name,
    category: platform.category,
    integrationStatus: platform.integrationStatus,
    authorization: platform.authorization,
    capabilities: platform.capabilities,
    limitations: platform.limitations,
    authorizedIntegrationAvailable: false,
    message: "Platform recognized. Connect its official account integration when credentials and consent flow are configured; this link will not be scraped or downloaded directly.",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "vidora-api",
    database: mongoose.connection.readyState === 1 ? "connected" : "not-configured",
    timestamp: new Date().toISOString(),
  });
});

const inspectSchema = z.object({ url: z.string().url().max(2048) });
const blockedHosts = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);
const directMediaExtensions = new Set([".mp4", ".webm", ".mov", ".m4v"]);

function isPrivateIp(host: string): boolean {
  const version = isIP(host);
  if (version === 4) {
    const octets = host.split(".").map(Number);
    return octets[0] === 10 ||
      octets[0] === 127 ||
      octets[0] === 0 ||
      (octets[0] === 169 && octets[1] === 254) ||
      (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
      (octets[0] === 192 && octets[1] === 168);
  }
  if (version === 6) {
    const normalized = host.toLowerCase();
    return normalized === "::" || normalized === "::1" ||
      normalized.startsWith("fc") || normalized.startsWith("fd") ||
      normalized.startsWith("fe80:");
  }
  return false;
}

app.post("/api/v1/links/inspect", (req, res) => {
  const parsed = inspectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Please provide a valid media URL." });
  }

  let url: URL;
  try {
    url = new URL(parsed.data.url);
  } catch {
    return res.status(400).json({ error: "Invalid URL." });
  }

  if (url.protocol !== "https:") {
    return res.status(400).json({ error: "Only HTTPS links are supported." });
  }

  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (blockedHosts.has(hostname) || isPrivateIp(hostname) ||
      hostname.endsWith(".local") || hostname.endsWith(".internal")) {
    return res.status(400).json({ error: "This host is not allowed." });
  }

  const pathname = url.pathname.toLowerCase();
  const extension = [...directMediaExtensions].find((item) => pathname.endsWith(item));

  if (!extension) {
    return res.status(200).json({
      supported: false,
      kind: "unknown",
      message: "This link is not a recognized direct media file. Use an official, authorized integration when available.",
    });
  }

  return res.json({
    supported: true,
    kind: "direct-media",
    format: extension.slice(1),
    quality: "Source quality (not yet inspected)",
    downloadUrl: url.toString(),
    message: "Direct media link recognized. Confirm you have permission to download this content.",
  });
});

app.use((_req, res) => res.status(404).json({ error: "Route not found." }));

async function startServer() {
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Vidora MongoDB connected");
  } else {
    console.log("MONGODB_URI not set; running without persistence");
  }

  app.listen(port, () => {
    console.log(`Vidora API listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Vidora startup failed:", error);
  process.exit(1);
});
