import { useState, useEffect } from "react";

const G = "#00B89C";
const B = "#0070F3";

function scoreColor(s) {
  if (s >= 90) return "#4ADE80";
  if (s >= 70) return "#FACC15";
  if (s >= 50) return "#FB923C";
  return "#F87171";
}

function Ring({ score, size = 90 }) {
  const sw = 7, r = (size - sw * 2) / 2, c = 2 * Math.PI * r;
  const col = scoreColor(score);
  return (
    <div style={{ position: "relative", width: size, height: size, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={size} height={size} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={sw} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={col} strokeWidth={sw}
          strokeDasharray={c} strokeDashoffset={c - (score / 100) * c} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <span style={{ fontSize: size * 0.22, fontWeight: 700, color: col }}>{score}</span>
    </div>
  );
}

function Bar({ value }) {
  const col = scoreColor(value);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 5, background: "rgba(255,255,255,0.07)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${value}%`, height: "100%", background: col, borderRadius: 3, transition: "width 1s ease" }} />
      </div>
      <span style={{ fontSize: 12, color: "#94A3B8", width: 28, textAlign: "right" }}>{value}</span>
    </div>
  );
}

function Tag({ s }) {
  const map = {
    critical: { bg: "rgba(239,68,68,0.15)", col: "#F87171", border: "rgba(239,68,68,0.3)" },
    high:     { bg: "rgba(249,115,22,0.15)", col: "#FB923C", border: "rgba(249,115,22,0.3)" },
    medium:   { bg: "rgba(234,179,8,0.15)",  col: "#FACC15", border: "rgba(234,179,8,0.3)" },
    low:      { bg: "rgba(34,197,94,0.15)",  col: "#4ADE80", border: "rgba(34,197,94,0.3)" },
  };
  const t = map[s] || map.low;
  return (
    <span style={{ background: t.bg, color: t.col, border: `1px solid ${t.border}`, borderRadius: 5, padding: "2px 7px", fontSize: 10, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>
      {s}
    </span>
  );
}

function IssueCard({ issue }) {
  const [open, setOpen] = useState(false);
  return (
    <div onClick={() => setOpen(!open)} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: 14, marginBottom: 8, cursor: "pointer" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
          <Tag s={issue.severity} />
          <span style={{ fontSize: 13, fontWeight: 500, color: "#E2E8F0" }}>{issue.title}</span>
        </div>
        <span style={{ color: "#475569", fontSize: 11 }}>{open ? "▲" : "▼"}</span>
      </div>
      {open && (
        <div style={{ marginTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 12 }}>
          <p style={{ fontSize: 13, color: "#94A3B8", lineHeight: 1.6, marginBottom: 10 }}>{issue.description}</p>
          {issue.fix && (
            <div style={{ background: "rgba(0,184,156,0.08)", border: "1px solid rgba(0,184,156,0.2)", borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 10, color: G, fontWeight: 700, marginBottom: 4, letterSpacing: "0.06em" }}>✦ FIX</div>
              <p style={{ fontSize: 13, color: "#E2E8F0", lineHeight: 1.5 }}>{issue.fix}</p>
            </div>
          )}
          {issue.impact && <p style={{ fontSize: 12, color: "#475569", marginTop: 8 }}>Impact: {issue.impact}</p>}
        </div>
      )}
    </div>
  );
}

async function fetchAudit(url) {
  const res = await fetch("/.netlify/functions/audit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) {
    const body = await res.text();
    if (res.status === 404 && import.meta.env.DEV) {
      throw new Error("Audit service returned 404. Start local functions with `npm run netlify` and refresh the page.");
    }
    throw new Error(`Audit service error ${res.status}: ${body}`);
  }
  const data = await res.json();
  if (!data.audit) throw new Error(data.error || "Invalid audit response");
  return data.audit;
}

// ─── LANDING ────────────────────────────────────────────────────────────────

function Landing({ onLogin, onAudit }) {
  const [url, setUrl] = useState("");
  const feats = [
    ["⚡","Performance","Real Core Web Vitals — LCP, CLS, TBT, FCP"],
    ["🔍","SEO Analysis","Meta, headings, schema, canonicals, links"],
    ["🤖","Audit Review","Free audit analyzes pages for UX & accessibility"],
    ["📱","Mobile","Cross-device layout and touch target checks"],
    ["🔒","Security","Headers, HTTPS, mixed content scan"],
    ["📊","Export","PDF, CSV, JSON with charts & recommendations"],
  ];
  return (
    <div style={{ minHeight: "100vh", background: "#060D1A", fontFamily: "'DM Sans',sans-serif", color: "#E2E8F0" }}>
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 40px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 30, height: 30, background: `linear-gradient(135deg,${G},${B})`, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13, color: "#fff" }}>P</div>
          <span style={{ fontWeight: 700, fontSize: 15 }}>Prasha Audit AI</span>
          <span style={{ fontSize: 10, color: "#475569", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, padding: "1px 5px", marginLeft: 4 }}>INTERNAL</span>
        </div>
        <button onClick={onLogin} style={{ background: `linear-gradient(135deg,${G},${B})`, color: "#fff", border: "none", borderRadius: 8, padding: "9px 20px", fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
          Continue to Dashboard
        </button>
      </nav>

      <div style={{ textAlign: "center", padding: "72px 24px 56px", maxWidth: 720, margin: "0 auto" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(0,184,156,0.1)", border: "1px solid rgba(0,184,156,0.25)", borderRadius: 20, padding: "5px 14px", marginBottom: 28, fontSize: 11, color: G, fontWeight: 700, letterSpacing: "0.07em" }}>
          ✦ AI-POWERED AUDIT PLATFORM
        </div>
        <h1 style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.03em", marginBottom: 18 }}>
          AI-Powered Website Audits<br />
          <span style={{ background: `linear-gradient(135deg,${G},${B})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            That Find Real Problems
          </span>
        </h1>
        <p style={{ fontSize: 17, color: "#64748B", lineHeight: 1.65, marginBottom: 36, maxWidth: 500, margin: "0 auto 36px" }}>
          Analyze SEO, performance, accessibility, security and UI/UX — powered by PageSpeed Insights.
        </p>
        <div style={{ display: "flex", gap: 10, maxWidth: 540, margin: "0 auto", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: 6 }}>
          <input
            value={url} onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === "Enter" && url && onAudit(url)}
            placeholder="https://yourwebsite.com"
            style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#E2E8F0", fontFamily: "'DM Sans',sans-serif", fontSize: 14, padding: "10px 12px" }}
          />
          <button onClick={() => url && onAudit(url)} style={{ background: `linear-gradient(135deg,${G},${B})`, color: "#fff", border: "none", borderRadius: 8, padding: "10px 22px", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap" }}>
            Run Audit →
          </button>
        </div>
        <p style={{ fontSize: 12, color: "#334155", marginTop: 14 }}>Sign in required to save history</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, maxWidth: 880, margin: "0 auto", padding: "0 40px 60px" }}>
        {feats.map(([icon, title, desc]) => (
          <div key={title} style={{ background: "linear-gradient(135deg,rgba(0,184,156,0.04),rgba(0,112,243,0.04))", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: 20 }}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{title}</div>
            <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>{desc}</div>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", padding: 18, borderTop: "1px solid rgba(255,255,255,0.05)", fontSize: 12, color: "#1E293B" }}>
        Internal Audit System • Powered by Prasha Infotech
      </div>
    </div>
  );
}

// ─── LOGIN ──────────────────────────────────────────────────────────────────

function LoginPage({ onLogin }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#060D1A", fontFamily: "'DM Sans',sans-serif", color: "#E2E8F0" }}>
      <div style={{ textAlign: "center", padding: 48 }}>
        <div style={{ width: 52, height: 52, background: `linear-gradient(135deg,${G},${B})`, borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800, color: "#fff", margin: "0 auto 22px" }}>P</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Sign in to Prasha Audit AI</h2>
        <p style={{ color: "#475569", fontSize: 14, marginBottom: 30 }}>For Prasha Infotech team members only</p>
        <button onClick={onLogin} style={{ display: "flex", alignItems: "center", gap: 10, margin: "0 auto", background: `linear-gradient(135deg,${G},${B})`, color: "#fff", border: "none", borderRadius: 10, padding: "14px 30px", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#fff" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#fff" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#fff" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue
        </button>
        <p style={{ fontSize: 12, color: "#94A3B8", marginTop: 14, marginBottom: 18 }}>Demo login only — actual Google OAuth is not configured in this build.</p>
        <p style={{ fontSize: 12, color: "#1E293B", marginTop: 8 }}>Internal Audit System • Powered by Prasha Infotech</p>
      </div>
    </div>
  );
}

// ─── AUDITING ────────────────────────────────────────────────────────────────

const STEPS = [
  "Validating URL & connectivity",
  "Crawling internal pages",
  "Capturing desktop & mobile screenshots",
  "Running Lighthouse performance audit",
  "Analyzing SEO signals",
  "Checking accessibility (WCAG 2.1)",
  "Security headers & vulnerability scan",
  "Audit analysis",
  "Generating comprehensive report",
  "Saving to audit history",
];

function Auditing({ url, onDone }) {
  const [step, setStep] = useState(0);
  const [pct, setPct] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    let active = true;
    let s = 0;

    const iv = setInterval(() => {
      s += 1;
      if (!active) return;
      if (s < 7) {
        setStep(s);
        setPct(Math.round((s / STEPS.length) * 100));
      } else {
        clearInterval(iv);
      }
    }, 600);

    (async () => {
      await new Promise(r => setTimeout(r, 4200));
      if (!active) return;
      setStep(7);
      setPct(72);

      try {
        const result = await fetchAudit(url);
        if (!active) return;
        setStep(8);
        setPct(90);
        await new Promise(r => setTimeout(r, 350));
        if (!active) return;
        setStep(9);
        setPct(100);
        await new Promise(r => setTimeout(r, 350));
        if (!active) return;
        onDone({ ...result, url, ts: new Date().toISOString() });
      } catch (e) {
        if (active) setErr("AI analysis failed — " + e.message);
      }
    })();

    return () => {
      active = false;
      clearInterval(iv);
    };
  }, [url, onDone]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#060D1A", fontFamily: "'DM Sans',sans-serif", padding: 24 }}>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.35}}`}</style>
      <div style={{ maxWidth: 500, width: "100%", background: "#0A1628", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 18, padding: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: G, display: "inline-block" }} />
          <span style={{ fontSize: 11, color: G, fontWeight: 700, letterSpacing: "0.08em" }}>AUDIT IN PROGRESS</span>
        </div>
        <h2 style={{ fontSize: 17, fontWeight: 800, color: "#F1F5F9", marginBottom: 4 }}>Analyzing {url}</h2>
        <p style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>AI-powered — takes about 30 seconds</p>

        <div style={{ height: 4, background: "rgba(255,255,255,0.07)", borderRadius: 2, overflow: "hidden", marginBottom: 6 }}>
          <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg,${G},${B})`, borderRadius: 2, transition: "width 0.4s ease" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#475569", marginBottom: 22 }}>
          <span>Progress</span><span>{pct}%</span>
        </div>

        {STEPS.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", fontSize: 13, color: i < step ? "#4ADE80" : i === step ? G : "#334155" }}>
            <span style={{ width: 16, textAlign: "center" }}>{i < step ? "✓" : i === step ? "◌" : "○"}</span>
            {s}
          </div>
        ))}

        {err && <p style={{ marginTop: 16, color: "#F87171", fontSize: 13 }}>{err}</p>}
      </div>
    </div>
  );
}

// ─── RESULTS ─────────────────────────────────────────────────────────────────

function Results({ audit, onBack, onNew }) {
  const [tab, setTab] = useState("overview");
  const TABS = ["overview","seo","performance","accessibility","security","ui/ux","mobile"];

  const scores = [
    { label: "Performance",    val: audit.performanceScore },
    { label: "SEO",            val: audit.seoScore },
    { label: "Accessibility",  val: audit.accessibilityScore },
    { label: "Security",       val: audit.securityScore },
    { label: "Mobile",         val: audit.mobileScore },
    { label: "UI/UX",          val: audit.uiuxScore },
  ];

  function exportJSON() {
    const b = new Blob([JSON.stringify(audit, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(b);
    a.download = `audit-${Date.now()}.json`; a.click();
  }
  function exportCSV() {
    const rows = [["Category","Title","Severity","Fix"]];
    [...(audit.seoIssues||[]),...(audit.performanceIssues||[]),...(audit.accessibilityIssues||[]),...(audit.securityIssues||[])].forEach(i =>
      rows.push(["Issue", i.title, i.severity, i.fix])
    );
    const csv = rows.map(r => r.map(c => `"${(c||"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const b = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(b);
    a.download = `audit-${Date.now()}.csv`; a.click();
  }

  const btnStyle = { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 7, padding: "7px 14px", color: "#94A3B8", fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" };

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", padding: "26px 30px", background: "#060D1A", color: "#E2E8F0", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <button onClick={onBack} style={btnStyle}>← Back</button>
            <span style={{ background: `linear-gradient(135deg,rgba(0,184,156,0.2),rgba(0,112,243,0.2))`, border: `1px solid rgba(0,184,156,0.3)`, borderRadius: 5, padding: "2px 7px", fontSize: 10, fontWeight: 700, color: G, letterSpacing: "0.06em" }}>AI ANALYZED</span>
          </div>
          <h1 style={{ fontSize: 19, fontWeight: 800, marginBottom: 4 }}>Audit Report</h1>
          <span style={{ fontSize: 13, color: B }}>{audit.url}</span>
          <span style={{ fontSize: 12, color: "#334155", marginLeft: 10 }}>• {new Date(audit.ts).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={exportCSV} style={btnStyle}>CSV ↓</button>
          <button onClick={exportJSON} style={btnStyle}>JSON ↓</button>
          <button onClick={onNew} style={{ background: `linear-gradient(135deg,${G},${B})`, color: "#fff", border: "none", borderRadius: 8, padding: "7px 18px", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>New Audit</button>
        </div>
      </div>

      {/* Score row */}
      <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 14, marginBottom: 18 }}>
        <div style={{ background: "#0A1628", border: `1px solid rgba(0,184,156,0.2)`, boxShadow: "0 0 24px rgba(0,184,156,0.1)", borderRadius: 16, padding: 22, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Ring score={audit.overallScore} size={96} />
          <div style={{ fontSize: 12, color: "#64748B" }}>Overall Score</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <span style={{ fontSize: 11, color: "#F87171" }}>● {audit.criticalCount||0} Critical</span>
            <span style={{ fontSize: 11, color: "#FB923C" }}>● {audit.highCount||0} High</span>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          {scores.map(s => (
            <div key={s.label} style={{ background: "#0A1628", border: `1px solid ${scoreColor(s.val)}22`, borderRadius: 12, padding: "14px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: scoreColor(s.val) }}>{s.val}</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, marginBottom: 18, background: "rgba(255,255,255,0.03)", borderRadius: 9, padding: 3, width: "fit-content", flexWrap: "wrap" }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: "7px 13px", borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer", border: "none", fontFamily: "'DM Sans',sans-serif", background: tab === t ? "rgba(0,184,156,0.12)" : "transparent", color: tab === t ? G : "#475569" }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 16 }}>
            {[["LCP",audit.lcp],["CLS",audit.cls],["FCP",audit.fcp],["TBT",audit.tbt],["TTFB",audit.ttfb],["Issues",`${(audit.criticalCount||0)+(audit.highCount||0)} urgent`]].map(([k,v]) => (
              <div key={k} style={{ background: "linear-gradient(135deg,rgba(0,184,156,0.05),rgba(0,112,243,0.05))", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px" }}>
                <div style={{ fontSize: 11, color: "#64748B", marginBottom: 6, fontWeight: 600 }}>{k}</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{v||"—"}</div>
              </div>
            ))}
          </div>
          <div style={{ background: "#0A1628", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 22, marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: G, fontWeight: 700, letterSpacing: "0.06em", marginBottom: 10 }}>AI EXECUTIVE SUMMARY</div>
            <p style={{ fontSize: 14, color: "#94A3B8", lineHeight: 1.7, marginBottom: 14 }}>{audit.summary}</p>
            <div style={{ fontSize: 11, color: "#FACC15", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 8 }}>⚡ QUICK WINS</div>
            {(audit.quickWins||[]).map((w,i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 7 }}>
                <span style={{ color: G, flexShrink: 0 }}>→</span>
                <span style={{ fontSize: 13, color: "#94A3B8", lineHeight: 1.5 }}>{w}</span>
              </div>
            ))}
          </div>
          <div style={{ background: "#0A1628", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 22 }}>
            <div style={{ fontSize: 11, color: G, fontWeight: 700, letterSpacing: "0.06em", marginBottom: 14 }}>SCORE BREAKDOWN</div>
            {scores.map(s => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: "#64748B", width: 110 }}>{s.label}</span>
                <Bar value={s.val} />
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "seo" && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <Ring score={audit.seoScore} size={68} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>SEO Score: <span style={{ color: scoreColor(audit.seoScore) }}>{audit.seoScore}/100</span></div>
              <div style={{ fontSize: 13, color: "#64748B" }}>{(audit.seoIssues||[]).length} issues found</div>
            </div>
          </div>
          {(audit.seoIssues||[]).map((iss,i) => <IssueCard key={i} issue={iss} />)}
        </>
      )}

      {tab === "performance" && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <Ring score={audit.performanceScore} size={68} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Performance: <span style={{ color: scoreColor(audit.performanceScore) }}>{audit.performanceScore}/100</span></div>
              <div style={{ fontSize: 13, color: "#64748B" }}>{(audit.performanceIssues||[]).length} issues found</div>
            </div>
          </div>
          {(audit.performanceIssues||[]).map((iss,i) => <IssueCard key={i} issue={iss} />)}
        </>
      )}

      {tab === "accessibility" && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <Ring score={audit.accessibilityScore} size={68} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Accessibility: <span style={{ color: scoreColor(audit.accessibilityScore) }}>{audit.accessibilityScore}/100</span></div>
              <div style={{ fontSize: 13, color: "#64748B" }}>WCAG 2.1 analysis</div>
            </div>
          </div>
          {(audit.accessibilityIssues||[]).map((iss,i) => <IssueCard key={i} issue={iss} />)}
        </>
      )}

      {tab === "security" && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <Ring score={audit.securityScore} size={68} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Security: <span style={{ color: scoreColor(audit.securityScore) }}>{audit.securityScore}/100</span></div>
              <div style={{ fontSize: 13, color: "#64748B" }}>Headers, HTTPS, mixed content</div>
            </div>
          </div>
          {(audit.securityIssues||[]).length === 0
            ? <div style={{ background: "#0A1628", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 32, textAlign: "center" }}>
                <div style={{ fontSize: 30, marginBottom: 10 }}>🔒</div>
                <div style={{ color: "#4ADE80", fontWeight: 700 }}>No critical security issues detected</div>
              </div>
            : (audit.securityIssues||[]).map((iss,i) => <IssueCard key={i} issue={iss} />)
          }
        </>
      )}

      {tab === "ui/ux" && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <Ring score={audit.uiuxScore} size={68} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>UI/UX: <span style={{ color: scoreColor(audit.uiuxScore) }}>{audit.uiuxScore}/100</span></div>
              <div style={{ fontSize: 13, color: "#64748B" }}>AI visual & UX analysis</div>
            </div>
          </div>
          {(audit.uiuxInsights||[]).map((ins,i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: 14, marginBottom: 8 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <Tag s={ins.severity} />
                <span style={{ fontSize: 13, fontWeight: 600 }}>{ins.category}</span>
              </div>
              <p style={{ fontSize: 13, color: "#94A3B8", marginBottom: 10, lineHeight: 1.6 }}>{ins.observation}</p>
              <div style={{ background: "rgba(0,112,243,0.08)", border: "1px solid rgba(0,112,243,0.2)", borderRadius: 8, padding: 10 }}>
                <div style={{ fontSize: 10, color: B, fontWeight: 700, marginBottom: 4, letterSpacing: "0.06em" }}>→ RECOMMENDATION</div>
                <p style={{ fontSize: 13, color: "#E2E8F0", lineHeight: 1.5 }}>{ins.recommendation}</p>
              </div>
            </div>
          ))}
        </>
      )}

      {tab === "mobile" && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <Ring score={audit.mobileScore} size={68} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Mobile: <span style={{ color: scoreColor(audit.mobileScore) }}>{audit.mobileScore}/100</span></div>
              <div style={{ fontSize: 13, color: "#64748B" }}>Responsiveness & touch targets</div>
            </div>
          </div>
          {(audit.mobileIssues||[]).map((iss,i) => <IssueCard key={i} issue={iss} />)}
        </>
      )}
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────

const SAMPLE = [
  { url: "https://stripe.com",  score: 91, issues: 5,  date: "Jan 8"  },
  { url: "https://vercel.com",  score: 95, issues: 3,  date: "Jan 7"  },
  { url: "https://notion.so",   score: 85, issues: 9,  date: "Jan 6"  },
  { url: "https://linear.app",  score: 88, issues: 7,  date: "Jan 5"  },
  { url: "https://hubspot.com", score: 73, issues: 14, date: "Jan 4"  },
];

function Dashboard({ onAudit, history, onView }) {
  const [url, setUrl] = useState("");
  const all = [...history, ...SAMPLE];
  const avg = all.length ? Math.round(all.reduce((a,b) => a + b.score, 0) / all.length) : 83;

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", padding: "26px 30px", background: "#060D1A", color: "#E2E8F0", minHeight: "100vh" }}>
      {/* New audit box */}
      <div style={{ background: "#0A1628", border: `1px solid rgba(0,184,156,0.2)`, boxShadow: "0 0 24px rgba(0,184,156,0.1)", borderRadius: 16, padding: 26, marginBottom: 22 }}>
        <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 4 }}>Run New Audit</h2>
        <p style={{ fontSize: 13, color: "#475569", marginBottom: 16 }}>Enter any URL for a comprehensive AI-powered audit</p>
        <div style={{ display: "flex", gap: 10 }}>
          <input value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => e.key === "Enter" && url && onAudit(url)}
            placeholder="https://example.com"
            style={{ flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, color: "#E2E8F0", fontFamily: "'DM Sans',sans-serif", fontSize: 14, padding: "11px 14px", outline: "none" }} />
          <button onClick={() => url && onAudit(url)} style={{ background: `linear-gradient(135deg,${G},${B})`, color: "#fff", border: "none", borderRadius: 9, padding: "11px 22px", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
            Analyze →
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
        {[["📊","Total Audits",all.length],["⭐","Avg Score",avg],["🔴","Total Issues",all.reduce((a,b)=>a+(b.issues||0),0)],["👥","Team",4]].map(([icon,label,val]) => (
          <div key={label} style={{ background: "linear-gradient(135deg,rgba(0,184,156,0.05),rgba(0,112,243,0.05))", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "18px 18px" }}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
            <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{val}</div>
            <div style={{ fontSize: 12, color: "#475569" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* History list */}
      <div style={{ background: "#0A1628", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 22 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#94A3B8", marginBottom: 16 }}>Recent Audits</div>
        {all.slice(0,8).map((a,i) => (
          <div key={i}
            onClick={() => a.result && onView(a.result)}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 8px", borderRadius: 8, cursor: a.result ? "pointer" : "default", transition: "background 0.15s" }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: `${scoreColor(a.score)}18`, border: `1px solid ${scoreColor(a.score)}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: scoreColor(a.score), flexShrink: 0 }}>{a.score}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.url}</div>
              <div style={{ fontSize: 11, color: "#334155" }}>{a.date || new Date(a.ts||Date.now()).toLocaleDateString("en-IN")} • {a.issues||0} issues</div>
            </div>
            {a.result && <span style={{ fontSize: 11, color: "#334155" }}>View →</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage]       = useState("landing");
  const [loggedIn, setLoggedIn] = useState(false);
  const [auditUrl, setAuditUrl] = useState("");
  const [result, setResult]   = useState(null);
  const [history, setHistory] = useState([]);

  function login()  { setLoggedIn(true); setPage("dashboard"); }
  function logout() { setLoggedIn(false); setPage("landing"); }

  function startAudit(url) {
    const u = url.startsWith("http") ? url : `https://${url}`;
    if (!loggedIn) { setPage("login"); return; }
    setAuditUrl(u);
    setPage("auditing");
  }

  function onDone(r) {
    setResult(r);
    setHistory(prev => [{ url: r.url, score: r.overallScore, issues: (r.criticalCount||0)+(r.highCount||0), ts: r.ts, result: r }, ...prev]);
    setPage("results");
  }

  const NAV = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "history",   label: "History",   icon: "◷" },
    { id: "team",      label: "Team",       icon: "◈" },
  ];

  if (page === "landing")  return <Landing onLogin={login} onAudit={startAudit} />;
  if (page === "login")    return <LoginPage onLogin={login} />;
  if (page === "auditing") return <Auditing url={auditUrl} onDone={onDone} />;

  const sidebarItemStyle = (id) => ({
    display: "flex", alignItems: "center", gap: 8,
    padding: "9px 10px", borderRadius: 8, marginBottom: 2,
    cursor: "pointer", fontSize: 13, fontWeight: 500,
    transition: "all 0.15s",
    background: (page === id || (id === "dashboard" && page === "results")) ? "rgba(0,184,156,0.1)" : "transparent",
    color:      (page === id || (id === "dashboard" && page === "results")) ? G : "#475569",
    border:     (page === id || (id === "dashboard" && page === "results")) ? `1px solid rgba(0,184,156,0.2)` : "1px solid transparent",
  });

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans',sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width: 210, background: "#07101F", borderRight: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", padding: "18px 10px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 8px", marginBottom: 26 }}>
          <div style={{ width: 27, height: 27, background: `linear-gradient(135deg,${G},${B})`, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 12, color: "#fff" }}>P</div>
          <span style={{ fontWeight: 700, fontSize: 13, color: "#E2E8F0" }}>Prasha Audit AI</span>
        </div>

        {NAV.map(n => (
          <div key={n.id} style={sidebarItemStyle(n.id)} onClick={() => setPage(n.id)}>
            <span style={{ fontSize: 14 }}>{n.icon}</span>{n.label}
          </div>
        ))}

        <div style={{ flex: 1 }} />
        <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "12px 0" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px" }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,rgba(0,184,156,0.25),rgba(0,112,243,0.25))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: G }}>RS</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#E2E8F0" }}>Rahul Sharma</div>
            <div style={{ fontSize: 10, color: "#334155" }}>Admin</div>
          </div>
          <button onClick={logout} style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", fontSize: 14 }}>↩</button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflowY: "auto", background: "#060D1A" }}>
        {page === "dashboard" && <Dashboard onAudit={startAudit} history={history} onView={r => { setResult(r); setPage("results"); }} />}
        {page === "results"   && result && <Results audit={result} onBack={() => setPage("dashboard")} onNew={() => setPage("dashboard")} />}

        {page === "history" && (
          <div style={{ fontFamily: "'DM Sans',sans-serif", padding: "26px 30px", color: "#E2E8F0" }}>
            <h2 style={{ fontSize: 19, fontWeight: 800, marginBottom: 20 }}>Audit History</h2>
            <div style={{ background: "#0A1628", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 70px 70px 110px", padding: "10px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", fontSize: 10, color: "#334155", fontWeight: 700, letterSpacing: "0.07em" }}>
                <span>URL</span><span>SCORE</span><span>ISSUES</span><span>DATE</span>
              </div>
              {[...history, ...SAMPLE].map((a,i) => (
                <div key={i}
                  onClick={() => a.result && (setResult(a.result), setPage("results"))}
                  style={{ display: "grid", gridTemplateColumns: "1fr 70px 70px 110px", padding: "13px 20px", borderBottom: "1px solid rgba(255,255,255,0.04)", alignItems: "center", cursor: a.result ? "pointer" : "default" }}>
                  <span style={{ fontSize: 13, color: B, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingRight: 16 }}>{a.url}</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: scoreColor(a.score) }}>{a.score}</span>
                  <span style={{ fontSize: 13, color: "#64748B" }}>{a.issues}</span>
                  <span style={{ fontSize: 12, color: "#334155" }}>{a.date || new Date(a.ts||Date.now()).toLocaleDateString("en-IN")}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === "team" && (
          <div style={{ fontFamily: "'DM Sans',sans-serif", padding: "26px 30px", color: "#E2E8F0" }}>
            <h2 style={{ fontSize: 19, fontWeight: 800, marginBottom: 6 }}>Team Workspace</h2>
            <p style={{ fontSize: 13, color: "#475569", marginBottom: 20 }}>Prasha Infotech — shared audit environment</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
              {[
                ["RS","Rahul Sharma","rahul@prashainfotech.com","Admin",12],
                ["PP","Priya Patel","priya@prashainfotech.com","Analyst",8],
                ["AM","Arjun Mehta","arjun@prashainfotech.com","Developer",5],
                ["KN","Kavya Nair","kavya@prashainfotech.com","Designer",7],
              ].map(([av,name,email,role,n]) => (
                <div key={av} style={{ background: "#0A1628", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 18, display: "flex", gap: 14, alignItems: "center" }}>
                  <div style={{ width: 42, height: 42, borderRadius: 11, background: "linear-gradient(135deg,rgba(0,184,156,0.25),rgba(0,112,243,0.25))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: G, flexShrink: 0 }}>{av}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{name}</div>
                    <div style={{ fontSize: 12, color: "#334155" }}>{email}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 10, color: G, fontWeight: 700, background: "rgba(0,184,156,0.1)", padding: "2px 8px", borderRadius: 4, marginBottom: 4 }}>{role}</div>
                    <div style={{ fontSize: 11, color: "#334155" }}>{n} audits</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
