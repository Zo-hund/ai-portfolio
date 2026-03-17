"use client";
import { useEffect, useState } from "react";

interface ReportMeta {
  filename: string;
  mtime: number;
  size: number;
}

interface ReportData {
  reports: ReportMeta[];
  latest: { filename: string; content: string } | null;
}

const SERVICES = [
  {
    id: "meeting",
    title: "Meeting Intelligence",
    description: "Notes → action items, decisions, summaries",
    emoji: "🎯",
    frontendUrl: "http://localhost:5174",
    healthUrl: "http://localhost:8012/health",
    port: { ui: 5174, api: 8012 },
    color: "indigo",
    tags: ["Claude", "Pydantic", "FastAPI"],
    startCmd: "cd 2-meeting-intelligence/backend && source .venv/Scripts/activate && uvicorn main:app --port 8012",
    frontendCmd: "cd 2-meeting-intelligence/frontend && npm run dev",
  },
  {
    id: "knowledge",
    title: "Knowledge Assistant",
    description: "Upload PDFs, ask questions, get cited answers",
    emoji: "📄",
    frontendUrl: "http://localhost:5173",
    healthUrl: "http://localhost:8011/health",
    port: { ui: 5173, api: 8011 },
    color: "purple",
    tags: ["RAG", "ChromaDB", "Citations"],
    startCmd: "cd 1-knowledge-assistant/backend && source .venv/Scripts/activate && uvicorn main:app --port 8011",
    frontendCmd: "cd 1-knowledge-assistant/frontend && npm run dev",
  },
  {
    id: "eval",
    title: "Prompt Eval Dashboard",
    description: "Compare prompts on cost, quality, latency",
    emoji: "📊",
    frontendUrl: "http://localhost:5175",
    healthUrl: "http://localhost:8003/health",
    port: { ui: 5175, api: 8003 },
    color: "cyan",
    tags: ["A/B Testing", "Metrics", "recharts"],
    startCmd: "cd 3-prompt-eval-dashboard/backend && source .venv/Scripts/activate && uvicorn main:app --port 8003",
    frontendCmd: "cd 3-prompt-eval-dashboard/frontend && npm run dev",
  },
  {
    id: "portfolio",
    title: "Portfolio Website",
    description: "Public-facing showcase with case studies",
    emoji: "🌐",
    frontendUrl: "http://localhost:3000",
    healthUrl: null,
    port: { ui: 3000, api: null },
    color: "green",
    tags: ["Next.js", "Dark UI", "Static"],
    startCmd: "cd 4-portfolio-website && npm run dev",
    frontendCmd: null,
  },
];

const DOCS = [
  {
    title: "Full Project Report",
    description: "Complete documentation — 1,068 lines covering all 5 projects",
    emoji: "📋",
    path: "C:\\Users\\Owner\\Documents\\AI-Portfolio-Docs\\AI-PORTFOLIO-FULL-REPORT.md",
    driveLabel: "AI-Portfolio-Docs/AI-PORTFOLIO-FULL-REPORT.md",
  },
  {
    title: "Skills Tracker",
    description: "Living skill log with proof links and completion checklist",
    emoji: "🎓",
    path: "C:\\Users\\Owner\\ai-portfolio\\skills.md",
    driveLabel: null,
  },
  {
    title: "Workflow Docs",
    description: "n8n workflows + CLI script usage guide",
    emoji: "⚙️",
    path: "C:\\Users\\Owner\\ai-portfolio\\5-workflows\\README.md",
    driveLabel: null,
  },
];

const COLOR_MAP: Record<string, { border: string; bg: string; badge: string; dot: string; btn: string }> = {
  indigo: {
    border: "hover:border-indigo-500/50",
    bg: "group-hover:bg-indigo-500/5",
    badge: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
    dot: "bg-indigo-400",
    btn: "bg-indigo-600 hover:bg-indigo-500",
  },
  purple: {
    border: "hover:border-purple-500/50",
    bg: "group-hover:bg-purple-500/5",
    badge: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    dot: "bg-purple-400",
    btn: "bg-purple-600 hover:bg-purple-500",
  },
  cyan: {
    border: "hover:border-cyan-500/50",
    bg: "group-hover:bg-cyan-500/5",
    badge: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    dot: "bg-cyan-400",
    btn: "bg-cyan-600 hover:bg-cyan-500",
  },
  green: {
    border: "hover:border-green-500/50",
    bg: "group-hover:bg-green-500/5",
    badge: "bg-green-500/20 text-green-400 border-green-500/30",
    dot: "bg-green-400",
    btn: "bg-green-700 hover:bg-green-600",
  },
};

type Status = "checking" | "online" | "offline";

function StatusDot({ status }: { status: Status }) {
  if (status === "checking")
    return <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse inline-block" />;
  if (status === "online")
    return <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />;
  return <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="text-xs text-gray-600 hover:text-gray-300 transition-colors ml-1"
      title="Copy command"
    >
      {copied ? "✓" : "⎘"}
    </button>
  );
}

export default function HubClient() {
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [lastChecked, setLastChecked] = useState<string>("");
  const [cmdExpanded, setCmdExpanded] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  async function fetchReports() {
    try {
      const res = await fetch("/api/reports");
      if (res.ok) setReportData(await res.json());
    } catch {
      // silently ignore
    }
  }

  async function checkAll() {
    const updates: Record<string, Status> = {};
    await Promise.all(
      SERVICES.map(async (s) => {
        if (!s.healthUrl) {
          updates[s.id] = "online"; // portfolio is this page, always "online"
          return;
        }
        try {
          const res = await fetch(s.healthUrl, { signal: AbortSignal.timeout(2500) });
          updates[s.id] = res.ok ? "online" : "offline";
        } catch {
          updates[s.id] = "offline";
        }
      })
    );
    setStatuses(updates);
    setLastChecked(new Date().toLocaleTimeString());
  }

  useEffect(() => {
    // Set all to checking first
    const init: Record<string, Status> = {};
    SERVICES.forEach((s) => (init[s.id] = "checking"));
    setStatuses(init);
    checkAll();
    fetchReports();
    const interval = setInterval(() => { checkAll(); fetchReports(); }, 15000);
    return () => clearInterval(interval);
  }, []);

  const onlineCount = Object.values(statuses).filter((s) => s === "online").length;

  return (
    <div className="min-h-screen bg-[#050914] text-gray-100">
      {/* Header */}
      <header className="border-b border-[#161B22] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">AI Portfolio Hub</h1>
              <p className="text-xs text-gray-500 mt-0.5">All projects · One dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span>
              <span>{onlineCount} / {SERVICES.length} online</span>
              {lastChecked && <span className="text-gray-700">· checked {lastChecked}</span>}
            </div>
            <button
              onClick={() => { checkAll(); fetchReports(); }}
              className="px-3 py-1.5 rounded-lg border border-[#161B22] text-gray-500 hover:text-gray-300 hover:border-gray-600 text-xs transition-colors"
            >
              ↻ Refresh
            </button>
            <a href="/" className="px-3 py-1.5 rounded-lg border border-[#161B22] text-gray-500 hover:text-gray-300 text-xs transition-colors">
              Portfolio ↗
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-10">

        {/* Project Cards */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">AI Tools</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SERVICES.map((svc) => {
              const c = COLOR_MAP[svc.color];
              const status = statuses[svc.id] ?? "checking";
              const isOpen = cmdExpanded === svc.id;

              return (
                <div
                  key={svc.id}
                  className={`group relative bg-[#0D1117] rounded-2xl border border-[#161B22] ${c.border} transition-all overflow-hidden`}
                >
                  <div className={`absolute inset-0 ${c.bg} transition-all pointer-events-none`} />

                  <div className="relative p-5 space-y-4">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{svc.emoji}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold text-white">{svc.title}</h3>
                            <StatusDot status={status} />
                            <span className={`text-xs ${status === "online" ? "text-green-400" : status === "offline" ? "text-red-400" : "text-yellow-400"}`}>
                              {status === "checking" ? "checking…" : status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">
                            UI :{svc.port.ui}{svc.port.api ? ` · API :${svc.port.api}` : ""}
                          </p>
                        </div>
                      </div>

                      <a
                        href={svc.frontendUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-shrink-0 px-4 py-2 rounded-lg ${c.btn} text-white text-sm font-medium transition-colors`}
                      >
                        Open ↗
                      </a>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-400 leading-relaxed">{svc.description}</p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                      {svc.tags.map((tag) => (
                        <span key={tag} className={`px-2 py-0.5 rounded text-xs border ${c.badge}`}>
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Start commands toggle */}
                    <div className="border-t border-[#161B22] pt-3">
                      <button
                        onClick={() => setCmdExpanded(isOpen ? null : svc.id)}
                        className="text-xs text-gray-600 hover:text-gray-400 transition-colors flex items-center gap-1"
                      >
                        <span className={`transition-transform ${isOpen ? "rotate-90" : ""}`}>▶</span>
                        Start commands
                      </button>
                      {isOpen && (
                        <div className="mt-3 space-y-2">
                          <div className="bg-gray-900 rounded-lg p-3 font-mono text-xs text-gray-300">
                            <span className="text-gray-600 select-none"># Backend API</span>
                            <div className="flex items-start justify-between gap-2 mt-1">
                              <span className="text-green-400">{svc.startCmd}</span>
                              <CopyButton text={svc.startCmd} />
                            </div>
                          </div>
                          {svc.frontendCmd && (
                            <div className="bg-gray-900 rounded-lg p-3 font-mono text-xs text-gray-300">
                              <span className="text-gray-600 select-none"># Frontend UI</span>
                              <div className="flex items-start justify-between gap-2 mt-1">
                                <span className="text-cyan-400">{svc.frontendCmd}</span>
                                <CopyButton text={svc.frontendCmd} />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Links */}
        <section>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-5">Quick Access</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* n8n */}
            <a
              href="http://localhost:5678"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#0D1117] rounded-xl border border-[#161B22] hover:border-orange-500/40 p-4 flex items-center gap-4 transition-colors"
            >
              <span className="text-2xl">🔄</span>
              <div>
                <p className="text-sm font-medium text-white group-hover:text-orange-300 transition-colors">n8n Workflows</p>
                <p className="text-xs text-gray-500">localhost:5678 · Import JSON from 5-workflows/n8n/</p>
              </div>
            </a>

            {/* GitHub */}
            <a
              href="https://github.com/Zo-hund"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#0D1117] rounded-xl border border-[#161B22] hover:border-gray-500/60 p-4 flex items-center gap-4 transition-colors"
            >
              <span className="text-2xl">⌨️</span>
              <div>
                <p className="text-sm font-medium text-white group-hover:text-gray-200 transition-colors">GitHub</p>
                <p className="text-xs text-gray-500">github.com/Zo-hund · Push repos here</p>
              </div>
            </a>

            {/* Google Drive */}
            <a
              href="https://drive.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#0D1117] rounded-xl border border-[#161B22] hover:border-yellow-500/40 p-4 flex items-center gap-4 transition-colors"
            >
              <span className="text-2xl">☁️</span>
              <div>
                <p className="text-sm font-medium text-white group-hover:text-yellow-300 transition-colors">Google Drive</p>
                <p className="text-xs text-gray-500">AI-Portfolio-Docs/ · Full report uploaded</p>
              </div>
            </a>
          </div>
        </section>

        {/* Docs */}
        <section>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-5">Documentation</h2>
          <div className="space-y-3">
            {DOCS.map((doc) => (
              <div
                key={doc.title}
                className="bg-[#0D1117] rounded-xl border border-[#161B22] p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{doc.emoji}</span>
                  <div>
                    <p className="text-sm font-medium text-white">{doc.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{doc.description}</p>
                    <p className="text-xs text-gray-700 font-mono mt-1">{doc.path}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {doc.driveLabel && (
                    <span className="px-2 py-1 rounded text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                      ☁ Drive
                    </span>
                  )}
                  <button
                    onClick={() => navigator.clipboard.writeText(doc.path)}
                    className="px-3 py-1.5 rounded-lg border border-[#161B22] text-gray-500 hover:text-gray-300 hover:border-gray-600 text-xs transition-colors"
                  >
                    Copy path
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Demo Reports */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Demo Reports</h2>
            <button
              onClick={fetchReports}
              className="px-3 py-1.5 rounded-lg border border-[#161B22] text-gray-500 hover:text-gray-300 hover:border-gray-600 text-xs transition-colors"
            >
              ↻ Refresh
            </button>
          </div>

          {!reportData || reportData.reports.length === 0 ? (
            <div className="bg-[#0D1117] rounded-xl border border-[#161B22] p-6 text-center">
              <p className="text-sm text-gray-500 mb-2">No reports yet.</p>
              <p className="text-xs text-gray-700 font-mono">cd ai-portfolio &amp;&amp; python agent/run.py</p>
            </div>
          ) : (
            <div className="bg-[#0D1117] rounded-xl border border-[#161B22] overflow-hidden">
              {/* Latest report header */}
              <div className="px-5 py-4 flex items-center justify-between border-b border-[#161B22]">
                <div className="flex items-center gap-3">
                  <span className="text-lg">📋</span>
                  <div>
                    <p className="text-sm font-medium text-white">{reportData.latest?.filename}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {reportData.reports.length} report{reportData.reports.length !== 1 ? "s" : ""} total ·{" "}
                      {new Date(reportData.reports[0].mtime).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-xs bg-green-500/10 text-green-400 border border-green-500/20">
                    Latest
                  </span>
                  <button
                    onClick={() => setReportOpen((o) => !o)}
                    className="px-3 py-1.5 rounded-lg border border-[#161B22] text-gray-400 hover:text-white hover:border-gray-600 text-xs transition-colors flex items-center gap-1"
                  >
                    <span className={`transition-transform inline-block ${reportOpen ? "rotate-90" : ""}`}>▶</span>
                    {reportOpen ? "Collapse" : "View report"}
                  </button>
                </div>
              </div>

              {/* Collapsible report content */}
              {reportOpen && reportData.latest && (
                <div className="border-b border-[#161B22]">
                  <pre className="p-5 text-xs text-gray-300 font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-[480px] overflow-y-auto">
                    {reportData.latest.content}
                  </pre>
                </div>
              )}

              {/* Past runs list */}
              {reportData.reports.length > 1 && (
                <div className="divide-y divide-[#161B22]">
                  {reportData.reports.slice(1).map((r) => (
                    <div key={r.filename} className="flex items-center justify-between px-5 py-2.5">
                      <span className="text-xs text-gray-600 font-mono">{r.filename}</span>
                      <div className="flex items-center gap-4 text-xs text-gray-700">
                        <span>{new Date(r.mtime).toLocaleString()}</span>
                        <span>{(r.size / 1024).toFixed(1)} KB</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Status Summary */}
        <section>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-5">System Status</h2>
          <div className="bg-[#0D1117] rounded-xl border border-[#161B22] divide-y divide-[#161B22]">
            {SERVICES.map((svc) => {
              const status = statuses[svc.id] ?? "checking";
              return (
                <div key={svc.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{svc.emoji}</span>
                    <span className="text-sm text-gray-300">{svc.title}</span>
                  </div>
                  <div className="flex items-center gap-6 text-xs">
                    {svc.port.api && (
                      <span className="text-gray-600 font-mono">API :{svc.port.api}</span>
                    )}
                    <span className="text-gray-600 font-mono">UI :{svc.port.ui}</span>
                    <div className="flex items-center gap-1.5">
                      <StatusDot status={status} />
                      <span className={
                        status === "online" ? "text-green-400" :
                        status === "offline" ? "text-red-400" : "text-yellow-400"
                      }>
                        {status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="text-lg">🔄</span>
                <span className="text-sm text-gray-300">n8n Workflows</span>
              </div>
              <div className="flex items-center gap-6 text-xs">
                <span className="text-gray-600 font-mono">:5678</span>
                <span className="text-gray-600">run <code className="bg-gray-800 px-1 rounded">npx n8n</code> to start</span>
              </div>
            </div>
          </div>
        </section>

      </main>

      <footer className="border-t border-[#161B22] px-6 py-4 mt-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-xs text-gray-700">
          <span>AI Portfolio Hub · Auto-refreshes every 15s</span>
          <span>Built with Next.js · claude-sonnet-4-6</span>
        </div>
      </footer>
    </div>
  );
}
