import { useState } from "react";
import { ArrowDownToLine, Check, Clipboard, Clock3, Film, FolderOpen, Link2, ShieldCheck, Sparkles, Zap } from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

type Inspection = {
  supported: boolean;
  kind?: string;
  format?: string;
  quality?: string;
  downloadUrl?: string;
  message: string;
  error?: string;
};

export default function App() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Inspection | null>(null);
  const [active, setActive] = useState("Home");

  async function inspectLink() {
    setResult(null);
    if (!url.trim()) {
      setResult({ supported: false, message: "Paste a media URL to get started." });
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${API}/api/v1/links/inspect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await response.json();
      setResult({ ...data, error: response.ok ? undefined : data.error });
    } catch {
      setResult({ supported: false, message: "Cannot reach Vidora API. Check that the backend is running." });
    } finally {
      setBusy(false);
    }
  }

  async function pasteLink() {
    try {
      const value = await navigator.clipboard.readText();
      if (value) setUrl(value);
    } catch {
      setResult({ supported: false, message: "Clipboard access is unavailable. Paste your link into the field." });
    }
  }

  function downloadDirect() {
    if (!result?.downloadUrl) return;
    const anchor = document.createElement("a");
    anchor.href = result.downloadUrl;
    anchor.rel = "noopener noreferrer";
    anchor.download = "";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark"><Film size={21} /></span><span>vidora<span className="brand-dot">.</span></span></a>
        <div className="side-label">WORKSPACE</div>
        {[
          { name: "Home", icon: <Sparkles size={18} /> },
          { name: "Downloads", icon: <ArrowDownToLine size={18} /> },
          { name: "My Library", icon: <FolderOpen size={18} /> },
        ].map((item) => <button key={item.name} className={`nav-item ${active === item.name ? "active" : ""}`} onClick={() => setActive(item.name)}>{item.icon}{item.name}</button>)}
        <div className="sidebar-bottom"><div className="pro-card"><div className="pro-icon"><Zap size={16} /></div><strong>Made for quality</strong><p>Keep your media workflow simple, fast and in your control.</p></div><div className="profile"><div className="avatar">V</div><div><strong>Vidora User</strong><small>Personal workspace</small></div><span className="online-dot" /></div></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div><div className="top-actions"><span className="secure-label"><ShieldCheck size={15} /> Private by design</span><div className="avatar small">V</div></div></header>
        <section className="hero">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR MEDIA, SIMPLIFIED</div>
          <h1>Every format.<br /><span>One beautiful space.</span></h1>
          <p className="hero-copy">Paste a direct media link to inspect its format and save content you have permission to download.</p>

          <div className="input-card">
            <div className="input-heading"><div className="input-icon"><Link2 size={18} /></div><div><strong>Paste your media link</strong><small>Direct MP4 and WebM links supported in this first release</small></div></div>
            <div className="url-row"><input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && inspectLink()} placeholder="https://example.com/your-video.mp4" aria-label="Media URL" /><button className="paste-btn" onClick={pasteLink}><Clipboard size={16} /> Paste</button></div>
            <div className="input-footer"><span><ShieldCheck size={14} /> Only download media you’re authorized to save</span><button className="primary-btn" disabled={busy} onClick={inspectLink}>{busy ? "Checking…" : "Inspect link"} <ArrowDownToLine size={17} /></button></div>
            {result && <div className={`result-panel ${result.supported ? "success" : "notice"}`}><div className="result-title">{result.supported ? <Check size={17} /> : <ShieldCheck size={17} />}{result.supported ? "Media link recognized" : "Link inspection"}</div><p>{result.error ?? result.message}</p>{result.supported && <div className="result-meta"><span>Format <b>{result.format?.toUpperCase()}</b></span><span>Quality <b>Source quality (not yet measured)</b></span><button onClick={downloadDirect}>Download file <ArrowDownToLine size={15} /></button></div>}</div>}
          </div>

          <div className="trust-row"><div><span className="trust-icon"><ShieldCheck size={17} /></span><span><b>Privacy first</b><small>No social passwords or cookies</small></span></div><div><span className="trust-icon"><Zap size={17} /></span><span><b>Direct downloads</b><small>Source-to-device when supported</small></span></div><div><span className="trust-icon"><Clock3 size={17} /></span><span><b>More coming</b><small>Authorized integrations roadmap</small></span></div></div>
        </section>
        <footer className="footer"><span>© 2026 Vidora</span><span>Your media. Your quality. Your control.</span><span className="footer-status"><i /> API-ready foundation</span></footer>
      </main>
    </div>
  );
}
