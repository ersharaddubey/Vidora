import { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine, Check, Clipboard, Clock3, Film, FolderOpen, Link2, Globe2,
  Pause, Play, RotateCcw, ShieldCheck, Sparkles, Trash2, X, Zap
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

type Inspection = {
  supported: boolean;
  format?: string;
  downloadUrl?: string;
  message: string;
  error?: string;
  quality?: string;
};
type MediaMeta = { width: number; height: number; label: string };
type PlatformMatch = { recognized: boolean; platform?: string; name?: string; integrationStatus?: string; message: string; limitations?: string };
type DownloadItem = {
  id: string; url: string; filename: string; format: string;
  status: "downloading" | "paused" | "completed" | "failed" | "cancelled";
  progress: number; received: number; total: number | null;
  quality: string; createdAt: number; error?: string;
};

function formatBytes(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "—";
  if (value < 1024) return value + " B";
  const units = ["KB", "MB", "GB", "TB"];
  let n = value / 1024, i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return n.toFixed(1) + " " + units[i];
}
function safeFilename(url: string, format: string): string {
  try {
    const last = decodeURIComponent(new URL(url).pathname.split("/").filter(Boolean).pop() ?? "videofoundery-media");
    const clean = last.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
    return /\.[a-z0-9]{2,5}$/i.test(clean) ? clean : clean + "." + format;
  } catch { return "videofoundery-media." + format; }
}
async function inspectVideoMetadata(url: string): Promise<MediaMeta | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    const timeout = window.setTimeout(() => { video.src = ""; resolve(null); }, 12_000);
    video.onloadedmetadata = () => {
      window.clearTimeout(timeout);
      const width = video.videoWidth, height = video.videoHeight;
      video.src = "";
      if (!width || !height) return resolve(null);
      const label = height >= 2160 ? "4K" : height >= 1440 ? "1440p" : height >= 1080 ? "1080p" : height >= 720 ? "720p" : height + "p";
      resolve({ width, height, label });
    };
    video.onerror = () => { window.clearTimeout(timeout); resolve(null); };
    video.src = url;
  });
}


type ArchiveResult = { identifier: string; title: string; creator?: string | string[] | null; rights: string; licenseUrl?: string | null; warning: string; files: { name: string; format: string; size: number | null; sourceUrl: string }[] };
type InstagramStatus = { configured: boolean; connected: boolean; expired?: boolean; username?: string | null; reason?: string | null };
type InstagramMedia = { id: string; caption: string; mediaType: string; mediaUrl: string | null; permalink: string | null; timestamp: string | null };
type PlatformCard = {
  id: string; name: string; category: string; authorization: string;
  capabilities: string[]; limitations: string; integrationStatus: string;
};
function PlatformsPage() {
  const [platforms, setPlatforms] = useState<PlatformCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [archiveId, setArchiveId] = useState("");
  const [archive, setArchive] = useState<ArchiveResult | null>(null);
  const [archiveError, setArchiveError] = useState("");
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [instagramStatus, setInstagramStatus] = useState<InstagramStatus>({ configured: false, connected: false });
  const [instagramMedia, setInstagramMedia] = useState<InstagramMedia[]>([]);
  const [instagramMediaError, setInstagramMediaError] = useState("");
  const [instagramMediaLoading, setInstagramMediaLoading] = useState(false);
  async function loadInstagramMedia() {
    setInstagramMediaError(""); setInstagramMediaLoading(true);
    try {
      const response = await fetch(`${API}/api/v1/accounts/instagram/media`, { credentials: "include" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load authorized Instagram media.");
      setInstagramMedia(data.items as InstagramMedia[]);
    } catch (err) { setInstagramMediaError(err instanceof Error ? err.message : "Could not load Instagram media."); }
    finally { setInstagramMediaLoading(false); }
  }
  async function disconnectInstagram() {
    try {
      const response = await fetch(`${API}/api/v1/accounts/instagram`, { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error("Could not disconnect Instagram.");
      setInstagramStatus(old => ({ ...old, connected: false, username: null })); setInstagramMedia([]);
    } catch (err) { setInstagramMediaError(err instanceof Error ? err.message : "Could not disconnect Instagram."); }
  }
  async function lookupArchive() {
    setArchive(null);
    setArchiveError("");
    const identifier = archiveId.trim();
    if (!/^[a-zA-Z0-9._-]{1,100}$/.test(identifier)) {
      setArchiveError("Enter a valid Internet Archive item identifier.");
      return;
    }
    setArchiveLoading(true);
    try {
      const response = await fetch(`${API}/api/v1/archive/${encodeURIComponent(identifier)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Archive lookup failed.");
      setArchive(data as ArchiveResult);
    } catch (err) {
      setArchiveError(err instanceof Error ? err.message : "Archive lookup failed.");
    } finally {
      setArchiveLoading(false);
    }
  }
  useEffect(() => {
    let live = true;
    fetch(`${API}/api/v1/accounts/status`, { credentials: "include" })
      .then(response => response.json())
      .then(data => { if (live) { setInstagramStatus(data as InstagramStatus); if (data.connected) void loadInstagramMedia(); } })
      .catch(() => { if (live) setInstagramStatus({ configured: false, connected: false, reason: "Account status unavailable." }); });
    fetch(`${API}/api/v1/integrations`)
      .then(async response => { if (!response.ok) throw new Error("Could not load the integration catalog."); return response.json(); })
      .then(data => { if (live) setPlatforms(data.integrations as PlatformCard[]); })
      .catch(err => { if (live) setError(err instanceof Error ? err.message : "Integration catalog unavailable."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);
  return <section className="downloads-page platforms-page">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> CONNECTED ECOSYSTEM</div><h2>Platform integrations</h2><p>Bring authorized media sources into one workspace. Connections activate only through official APIs and account-owner consent.</p></div></div>
    <div className="platform-notice"><ShieldCheck size={18}/><span><b>Authorization first</b><small>No password collection, private scraping, DRM bypass or hidden stream extraction. Instagram connects only through its official professional-account API; other providers stay disabled until their official workflows are ready.</small></span></div>
    {loading ? <div className="empty-state">Loading platform catalog…</div> : error ? <div className="empty-state">{error}</div> :
      <div className="platform-grid">{platforms.map(platform => <article className="platform-card" key={platform.id}>
        <div className="platform-card-top"><div className="platform-symbol"><Globe2 size={20}/></div><span className="integration-status">{platform.id === "instagram" && instagramStatus.connected ? `Connected · @${instagramStatus.username ?? "account"}` : "Setup required"}</span></div>
        <h3>{platform.name}</h3><small className="platform-category">{platform.category.replace("-", " ")}</small>
        <p>{platform.authorization}</p>
        <strong>Authorized capabilities</strong><ul>{platform.capabilities.map(capability => <li key={capability}>{capability}</li>)}</ul>
        <div className="platform-limit">{platform.limitations}</div>
        {platform.id === "instagram" ? <button className="connect-btn" type="button" disabled={!instagramStatus.configured && !instagramStatus.connected} onClick={() => { instagramStatus.connected && !instagramStatus.expired ? void loadInstagramMedia() : window.location.assign(`${API}/api/v1/accounts/instagram/start`); }}>{instagramStatus.connected ? (instagramStatus.expired ? "Reconnect Instagram" : "Load authorized media") : "Connect Instagram account"}</button> : <button className="connect-btn" type="button" disabled title="This provider does not yet have an implemented official account connection.">Connect account · not available</button>}
      </article>)}</div>}
    {instagramStatus.connected && !instagramStatus.expired && <article className="archive-lookup">
      <div><div className="eyebrow"><span className="eyebrow-line" /> ACCOUNT-AUTHORIZED LIBRARY</div><h3>Instagram media · @{instagramStatus.username}</h3><p>Only media returned by Instagram for the connected professional account is listed. Copy a post link and paste it on Home to check download eligibility.</p><button className="primary-btn" disabled={instagramMediaLoading} onClick={loadInstagramMedia}>{instagramMediaLoading ? "Loading…" : "Refresh media"}</button> <button className="clear-btn" onClick={disconnectInstagram}>Disconnect account</button></div>
      {instagramMediaError && <p className="archive-error" role="alert">{instagramMediaError}</p>}
      <div className="archive-files">{instagramMedia.length ? instagramMedia.map(item => <div key={item.id}><span>{item.caption || `Instagram ${item.mediaType.toLowerCase()}`}</span><small>{item.mediaType} · {item.timestamp ?? "Date unavailable"} {item.permalink && <a href={item.permalink} target="_blank" rel="noreferrer">Open post</a>}</small>{item.permalink && <button className="text-action" onClick={() => { void navigator.clipboard.writeText(item.permalink!).then(() => setInstagramMediaError("Post link copied. Paste it on Home to check download eligibility.")).catch(() => setInstagramMediaError("Clipboard unavailable; copy the post link from Instagram.")); }}>Copy post link</button>}</div>) : <small>{instagramMediaLoading ? "Loading account media…" : "No authorized media returned yet."}</small>}</div>
    </article>}
    <article className="archive-lookup">
      <div><div className="eyebrow"><span className="eyebrow-line" /> PUBLIC ARCHIVE</div><h3>Internet Archive lookup</h3><p>Find public item metadata and files the Archive exposes. Review item rights before reuse.</p></div>
      <div className="archive-search"><input value={archiveId} onChange={event => setArchiveId(event.target.value)} onKeyDown={event => event.key === "Enter" && lookupArchive()} placeholder="Enter an item identifier (e.g. opensource_movies)" aria-label="Internet Archive item identifier"/><button className="primary-btn" disabled={archiveLoading} onClick={lookupArchive}>{archiveLoading ? "Looking up…" : "Find item"}</button></div>
      {archiveError && <p className="archive-error" role="alert">{archiveError}</p>}
      {archive && <div className="archive-result"><h4>{archive.title}</h4><small>{archive.identifier}{archive.creator ? " · " + (Array.isArray(archive.creator) ? archive.creator.join(", ") : archive.creator) : ""}</small><p><b>Rights:</b> {archive.rights} {archive.licenseUrl && <a href={archive.licenseUrl} target="_blank" rel="noreferrer">View license</a>}</p><div className="archive-files">{archive.files.length ? archive.files.map(file => <a key={file.name} href={file.sourceUrl} target="_blank" rel="noreferrer"><span>{file.name}</span><small>{file.format}{file.size ? " · " + formatBytes(file.size) : ""}</small></a>) : <small>No candidate media files were listed for this item.</small>}</div><p className="archive-warning">{archive.warning}</p></div>}
    </article>
    <p className="platform-footnote">{instagramStatus.connected && !instagramStatus.expired ? `Instagram account @${instagramStatus.username ?? ""} is connected. Paste one of its post links on Home; Videofoundery will check it against the authorized media library before showing Download.` : instagramStatus.reason ?? "Instagram connection requires developer credentials, an HTTPS callback and MongoDB-backed encrypted token storage."} Other providers remain unavailable until their official account and media APIs are implemented. Never enter passwords or OTPs into Videofoundery.</p>
  </section>;
}

export default function App() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Inspection | null>(null);
  const [meta, setMeta] = useState<MediaMeta | null>(null);
  const [platformMatch, setPlatformMatch] = useState<PlatformMatch | null>(null);
  const [active, setActive] = useState("Home");
  const [history, setHistory] = useState<DownloadItem[]>([]);
  const [notice, setNotice] = useState("");
  const chunks = useRef(new Map<string, BlobPart[]>());
  const controllers = useRef(new Map<string, AbortController>());
  const cancelled = useRef(new Set<string>());
  const itemsRef = useRef(history);

  useEffect(() => { itemsRef.current = history; }, [history]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connectionResult = params.get("instagram_connection");
    if (!connectionResult) return;
    setActive("Platforms");
    setNotice(connectionResult === "connected"
      ? "Instagram account connected. Your authorized media is ready to check."
      : params.get("reason") ?? "Instagram connection was not completed.");
    params.delete("instagram_connection");
    params.delete("reason");
    const query = params.toString();
    window.history.replaceState({}, "", window.location.pathname + (query ? `?${query}` : "") + window.location.hash);
  }, []);

  function patchItem(id: string, patch: Partial<DownloadItem>) {
    setHistory(old => old.map(item => item.id === id ? { ...item, ...patch } : item));
  }

  async function inspectLink() {
    setResult(null); setMeta(null); setPlatformMatch(null);
    if (!url.trim()) { setResult({ supported: false, message: "Paste a link to get started." }); return; }
    setBusy(true);
    try {
      const classifyResponse = await fetch(`${API}/api/v1/links/classify`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const classified = await classifyResponse.json() as PlatformMatch;
      if (classifyResponse.ok && classified.recognized) setPlatformMatch(classified);

      const response = await fetch(`${API}/api/v1/links/inspect`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await response.json() as Inspection;
      if (classified.recognized && classified.platform === "instagram") {
        const authorizedResponse = await fetch(`${API}/api/v1/accounts/resolve`, {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: url.trim() }),
        });
        const authorized = await authorizedResponse.json() as Inspection;
        if (authorizedResponse.ok && authorized.supported && authorized.downloadUrl) {
          setResult(authorized); setMeta(await inspectVideoMetadata(authorized.downloadUrl)); return;
        }
        setResult({ supported: false, message: authorized.message ?? "This Instagram post is not available through the connected account." });
      } else if (classified.recognized && !data.supported) {
        setResult({
          supported: false,
          message: `${classified.name} link recognized. ${classified.message} This link is not a direct media file, so Videofoundery will not show a misleading Download button.`,
        });
      } else {
        setResult({ ...data, error: response.ok ? undefined : data.error });
      }
      if (response.ok && data.supported && data.downloadUrl) {
        const detected = await inspectVideoMetadata(data.downloadUrl);
        setMeta(detected);
      }
    } catch {
      setResult({ supported: false, message: "Cannot reach Videofoundery API. Check that the backend is running." });
    } finally { setBusy(false); }
  }

  async function pasteLink() {
    try { const value = await navigator.clipboard.readText(); if (value) setUrl(value); }
    catch { setNotice("Clipboard access is unavailable. Paste your link into the field."); }
  }

  async function runDownload(item: DownloadItem, resume: boolean) {
    const controller = new AbortController();
    controllers.current.set(item.id, controller);
    const previous = resume ? (chunks.current.get(item.id) ?? []) : [];
    cancelled.current.delete(item.id);
    let received = previous.reduce((sum, part) => sum + new Blob([part]).size, 0);
    let total: number | null = item.total;
    patchItem(item.id, { status: "downloading", error: undefined, received, progress: total ? Math.min(99, received / total * 100) : 0 });
    try {
      const headers = new Headers();
      if (resume && received > 0) headers.set("Range", `bytes=${received}-`);
      const response = await fetch(item.url, { headers, signal: controller.signal, mode: "cors" });
      if (!response.ok) throw new Error(`Source returned HTTP ${response.status}`);
      let parts = previous;
      const contentLength = Number(response.headers.get("Content-Length")) || null;
      const range = response.headers.get("Content-Range");
      // Content-Range is not always exposed by cross-origin servers. HTTP 206 itself
      // confirms a partial response; when the server ignores Range (200), restart cleanly.
      if (resume && received > 0 && response.status !== 206) {
        parts = [];
        received = 0;
        chunks.current.set(item.id, parts);
      }
      if (response.status === 206) {
        const match = range?.match(/^bytes (\d+)-(\d+)\/(\d+|\*)$/);
        if (match && Number(match[1]) !== received) {
          throw new Error("The source returned an unexpected byte range. Retry the download from the beginning.");
        }
        if (match && match[3] !== "*") total = Number(match[3]);
        else if (contentLength) total = item.total ?? received + contentLength;
      } else {
        total = contentLength ?? item.total;
      }
      if (!response.body) throw new Error("This browser cannot stream the response.");
      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        // Mutate the chunk list instead of copying the entire array for every chunk.
        // This avoids quadratic copying for large media files.
        parts.push(value);
        received += value.byteLength;
        chunks.current.set(item.id, parts);
        patchItem(item.id, { received, total, progress: total ? Math.min(99, received / total * 100) : 0 });
      }
      const blob = new Blob(parts, { type: response.headers.get("Content-Type") || "application/octet-stream" });
      chunks.current.delete(item.id);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl; anchor.download = item.filename; document.body.appendChild(anchor);
      anchor.click(); anchor.remove();
      // Give the browser time to begin consuming the object URL before releasing it.
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      patchItem(item.id, { status: "completed", received: blob.size, total: blob.size, progress: 100 });
      setNotice("Download completed. Your browser saved the file.");
    } catch (error) {
      if (cancelled.current.has(item.id)) {
        chunks.current.delete(item.id);
        patchItem(item.id, { status: "cancelled", received: 0, progress: 0 });
      } else if (controller.signal.aborted) {
        patchItem(item.id, { status: "paused", received, total, progress: total ? Math.min(99, received / total * 100) : 0 });
      } else {
        patchItem(item.id, { status: "failed", received, error: error instanceof Error ? error.message : "Download failed." });
      }
    } finally { controllers.current.delete(item.id); }
  }

  function startDownload() {
    if (!result?.supported || !result.downloadUrl) return;
    const format = result.format ?? "mp4";
    const item: DownloadItem = {
      id: crypto.randomUUID(), url: result.downloadUrl, filename: safeFilename(result.downloadUrl, format),
      format, status: "downloading", progress: 0, received: 0, total: null,
      quality: meta?.label ?? "Source quality unknown", createdAt: Date.now(),
    };
    chunks.current.set(item.id, []);
    setHistory(old => [item, ...old]);
    setActive("Downloads");
    void runDownload(item, false);
  }

  function pauseDownload(id: string) { controllers.current.get(id)?.abort(); }
  function resumeDownload(item: DownloadItem) {
    if (item.status !== "paused" && item.status !== "failed") return;
    void runDownload(item, item.status === "paused" && (chunks.current.get(item.id)?.length ?? 0) > 0);
  }
  function cancelDownload(id: string) {
    cancelled.current.add(id);
    controllers.current.get(id)?.abort();
    chunks.current.delete(id);
    patchItem(id, { status: "cancelled", progress: 0, received: 0 });
  }
  function clearHistory() {
    setHistory(old => old.filter(item => item.status === "downloading"));
    for (const id of chunks.current.keys()) if (!controllers.current.has(id)) chunks.current.delete(id);
  }

  const activeDownloads = history.filter(item => item.status === "downloading");
  const shownItems = active === "Downloads" ? history : active === "Recent downloads" ? history.filter(item => item.status === "completed") : [];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); setActive("Home"); }}><span className="brand-mark"><Film size={21} /></span><span>videofoundery<span className="brand-dot">.</span></span></a>
        <div className="side-label">WORKSPACE</div>
        {[
          { name: "Home", icon: <Sparkles size={18} /> },
          { name: "Downloads", icon: <ArrowDownToLine size={18} />, count: activeDownloads.length },
          { name: "Recent downloads", icon: <FolderOpen size={18} /> },
          { name: "Platforms", icon: <Globe2 size={18} /> },
        ].map(item => <button key={item.name} className={`nav-item ${active === item.name ? "active" : ""}`} onClick={() => setActive(item.name)}>{item.icon}{item.name}{item.count ? <span className="nav-count">{item.count}</span> : null}</button>)}
        <div className="sidebar-bottom"><div className="pro-card"><div className="pro-icon"><Zap size={16} /></div><strong>Made for quality</strong><p>Save authorized media with a clean, reliable workflow.</p></div><div className="profile"><div className="avatar">V</div><div><strong>Videofoundery User</strong><small>Personal workspace</small></div><span className="online-dot" /></div></div>
      </aside>
      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div><div className="top-actions"><span className="secure-label"><ShieldCheck size={15} /> Private by design</span><div className="avatar small">V</div></div></header>
        {active === "Platforms" ? <PlatformsPage /> : active === "Home" ? <section className="hero">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR MEDIA, SIMPLIFIED</div>
          <h1>Every format.<br /><span>One beautiful space.</span></h1>
          <p className="hero-copy">Paste a direct media link and save authorized media straight to your device. Videofoundery does not keep a copy of your downloaded file.</p>
          <div className="input-card">
            <div className="input-heading"><div className="input-icon"><Link2 size={18} /></div><div><strong>Paste your media link</strong><small>Paste a social link to identify its platform, or a direct MP4/WebM/MOV/M4V file to download</small></div></div>
            <div className="url-row"><input value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => e.key === "Enter" && inspectLink()} placeholder="https://example.com/your-video.mp4" aria-label="Media URL" /><button className="paste-btn" onClick={pasteLink}><Clipboard size={16} /> Paste link</button></div>
            <div className="input-footer"><span><ShieldCheck size={14} /> Only download media you’re authorized to save</span><button className="primary-btn" disabled={busy} onClick={inspectLink}>{busy ? "Checking…" : "Check link"} <ArrowDownToLine size={17} /></button></div>
            {platformMatch && <div className="result-panel notice"><div className="result-title"><Globe2 size={17} /> {platformMatch.name} recognized</div><p>{platformMatch.message}</p><small>Account connection: {platformMatch.integrationStatus === "connected" ? "Connected" : "Not connected — open Platforms to review setup."}</small><div><button className="text-action" onClick={() => setActive("Platforms")}>Open platform connections</button></div></div>}
            {result && <div className={`result-panel ${result.supported ? "success" : "notice"}`}><div className="result-title">{result.supported ? <Check size={17} /> : <ShieldCheck size={17} />}{result.supported ? "Media link recognized" : "Link inspection"}</div><p>{result.error ?? result.message}</p>{result.supported && <div className="result-meta"><span>Format <b>{result.format?.toUpperCase()}</b></span><span>Resolution <b>{meta ? `${meta.label} · ${meta.width}×${meta.height}` : "Unavailable from source/browser"}</b></span><button onClick={startDownload}><ArrowDownToLine size={15} /> Download</button></div>}</div>}
          </div>
          <div className="trust-row"><div><span className="trust-icon"><ShieldCheck size={17} /></span><span><b>Privacy first</b><small>No file uploads or cloud copies</small></span></div><div><span className="trust-icon"><Zap size={17} /></span><span><b>Direct downloads</b><small>Pause and resume where supported</small></span></div><div><span className="trust-icon"><Clock3 size={17} /></span><span><b>Source quality</b><small>No artificial upscaling claims</small></span></div></div>
        </section> : <section className="downloads-page">
          <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR MEDIA</div><h2>{active === "Downloads" ? "Download manager" : "Recent downloads"}</h2><p>{active === "Downloads" ? "Track, pause, resume and retry your active downloads." : "Completed downloads in this tab only. Videofoundery does not upload or store your files."}</p></div><button className="clear-btn" onClick={clearHistory}><Trash2 size={15} /> Clear history</button></div>
          {shownItems.length === 0 ? <div className="empty-state"><div className="empty-icon"><FolderOpen size={26} /></div><strong>{active === "Downloads" ? "No downloads yet" : "No completed downloads in this session"}</strong><p>Inspect an authorized direct media link to get started.</p><button className="primary-btn" onClick={() => setActive("Home")}>Add a media link</button></div> :
            <div className="download-list">{shownItems.map(item => <article className="download-card" key={item.id}><div className="file-icon"><Film size={20} /></div><div className="file-info"><strong>{item.filename}</strong><small>{item.format.toUpperCase()} · {item.quality} · {formatBytes(item.received)}{item.total ? ` / ${formatBytes(item.total)}` : ""}</small><div className="progress-track"><div className="progress-fill" style={{ width: `${item.progress}%` }} /></div><small className="status-text">{item.status === "failed" ? item.error : item.status === "completed" ? "Completed" : item.status === "paused" ? "Paused" : item.status === "cancelled" ? "Cancelled" : "Downloading"}</small></div><div className="download-actions">{item.status === "downloading" ? <button title="Pause" onClick={() => pauseDownload(item.id)}><Pause size={16} /></button> : item.status === "paused" || item.status === "failed" ? <button title="Resume or retry" onClick={() => resumeDownload(item)}><Play size={16} /></button> : null}{item.status !== "completed" && <button title="Cancel" onClick={() => cancelDownload(item.id)}><X size={16} /></button>}</div></article>)}</div>}
        </section>}
        {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={14} /></button></div>}
        <footer className="footer"><span>© 2026 Videofoundery</span><span>Your media. Your quality. Your control.</span><span className="footer-status"><i /> {activeDownloads.length ? `${activeDownloads.length} active` : "Ready"}</span></footer>
      </main>
    </div>
  );
}
