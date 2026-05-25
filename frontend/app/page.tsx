"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import QueryEditor from "@/components/QueryEditor";
import ScoreRing from "@/components/ScoreRing";
import IssueList from "@/components/IssueList";
import AIExplanation from "@/components/AIExplanation";
import BeforeAfter from "@/components/BeforeAfter";
import ExplainPlan from "@/components/ExplainPlan";
import ExportButtons from "@/components/ExportButtons";

const API = "http://localhost:8000";

interface AnalysisResult {
  score: number;
  issues: any[];
  explain_plan: any[];
  optimized_query: string;
  index_suggestions: any[];
  ai_explanation: any;
  before_after: any;
  score_breakdown: any;
}

const SAMPLE_QUERIES = [
  { id: 1, name: "Full Table Scan",   tag: "critical", sql: "SELECT * FROM orders WHERE customer_id = 100;" },
  { id: 2, name: "SELECT * Horror",   tag: "warning",  sql: "SELECT * FROM users WHERE status = 'active' ORDER BY created_at;" },
  { id: 3, name: "No WHERE Clause",   tag: "critical", sql: "SELECT * FROM transactions;" },
  { id: 4, name: "Leading Wildcard",  tag: "critical", sql: "SELECT id, name FROM products WHERE name LIKE '%phone%';" },
  { id: 5, name: "Well Optimized",    tag: "good",     sql: "SELECT id, name, email FROM users WHERE id = 42 LIMIT 1;" },
];

export default function Home() {
  const [query, setQuery]     = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState<AnalysisResult | null>(null);
  const [error, setError]     = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ai" | "issues" | "plan" | "compare">("ai");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("querymind_token");
    const email = localStorage.getItem("querymind_user");
    if (token && email) {
      setUserEmail(email);
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const queryParam = params.get("query");
      if (queryParam) {
        setQuery(queryParam);
        // Clean URL params
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem("querymind_token");
    localStorage.removeItem("querymind_user");
    setUserEmail(null);
  };

  async function analyze() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, user_email: userEmail }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Analysis failed");
      }
      const data = await res.json();
      setResult(data);
      setActiveTab("ai");
    } catch (e: any) {
      setError(e.message || "Failed to connect to backend. Make sure the server is running.");
    } finally {
      setLoading(false);
    }
  }

  function loadSample(sql: string) {
    setQuery(sql);
    setResult(null);
    setError(null);
  }

  const issueCount = result?.issues?.length ?? 0;
  const criticals  = result?.issues?.filter((i: any) => i.severity === "critical").length ?? 0;

  return (
    <main className={styles.main}>
      {/* ── Nav ─────────────────────────────────────────────────── */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </div>
            <span>QueryMind <strong>AI</strong></span>
          </div>
          <div className={styles.navLinks}>
            <span className={styles.navTag}>SQLite</span>
            <span className={styles.navTag}>Groq LLM</span>
            <span className={styles.navTag} style={{ background: "rgba(52,211,153,0.1)", color: "#34d399", border: "1px solid rgba(52,211,153,0.2)" }}>
              622K rows
            </span>
            <div className={styles.navDivider}></div>
            {userEmail ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Link href="/dashboard" className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem", textDecoration: "none" }}>Dashboard</Link>
                <Link href="/history" className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem", textDecoration: "none" }}>History</Link>
                <span className={styles.navUser}>{userEmail}</span>
                <button onClick={handleSignOut} className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem" }}>
                  Sign Out
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <Link href="/login" className="btn-ghost" style={{ padding: "4px 12px", fontSize: "0.8rem", textDecoration: "none" }}>Log In</Link>
                <Link href="/signup" className="btn-primary" style={{ padding: "4px 12px", fontSize: "0.8rem", textDecoration: "none" }}>Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>AI-Powered Database Intelligence</div>
        <h1 className={styles.heroTitle}>
          Stop Guessing.<br />
          <span className="gradient-text">Optimize with AI.</span>
        </h1>
        <p className={styles.heroSub}>
          Paste any SQL query. Get instant bottleneck detection, AI explanations,
          index recommendations, and performance predictions.
        </p>
      </section>

      {/* ── Main Content ────────────────────────────────────────── */}
      <div className={styles.content}>
        {/* Left: Editor + Samples */}
        <div className={styles.leftCol}>
          {/* Sample Queries */}
          <div className={styles.samplesLabel}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m13 2-2 2.5h3L12 7"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.29 7 22h10c0-1.71-.85-3.25-2.03-3.79C14.47 17.98 14 17.55 14 17v-2.34"/><path d="M11 4h2"/><path d="M12 4v4"/></svg>
            Try a slow query
          </div>
          <div className={styles.samples}>
            {SAMPLE_QUERIES.map(s => (
              <button
                key={s.id}
                id={`sample-query-${s.id}`}
                className={styles.sampleBtn}
                onClick={() => loadSample(s.sql)}
              >
                <span className={`tag tag-${s.tag}`}>{s.tag}</span>
                {s.name}
              </button>
            ))}
          </div>

          <QueryEditor
            value={query}
            onChange={setQuery}
            onAnalyze={analyze}
            loading={loading}
          />

          {error && (
            <div className={styles.errorBox}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>
              {error}
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className={styles.rightCol}>
          {!result && !loading && (
            <div className={styles.placeholder}>
              <div className={styles.placeholderIcon}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
              </div>
              <div className={styles.placeholderTitle}>Ready to Analyze</div>
              <div className={styles.placeholderDesc}>
                Select a sample query or paste your own SQL, then click Analyze Query.
              </div>
              <div className={styles.features}>
                {["Bottleneck Detection", "AI Explanations", "Index Recommendations", "Performance Prediction"].map(f => (
                  <span key={f} className={styles.feature}>{f}</span>
                ))}
              </div>
            </div>
          )}

          {loading && (
            <div className={styles.placeholder}>
              <div className={styles.loadingRing} />
              <div className={styles.placeholderTitle}>Analyzing Query...</div>
              <div className={styles.placeholderDesc}>Running rule engine + Groq AI analysis</div>
            </div>
          )}

          {result && (
            <div className={styles.results}>
              {/* Score + summary row */}
              <div className={styles.scoreRow}>
                <div className={`card ${styles.scoreCard}`}>
                  <ScoreRing score={result.score} breakdown={result.score_breakdown} />
                </div>
                <div className={styles.summaryCards}>
                  <div className={`card ${styles.summaryCard}`}>
                    <div className={styles.summaryNum} style={{ color: criticals > 0 ? "#f87171" : "#34d399" }}>
                      {criticals}
                    </div>
                    <div className={styles.summaryLabel}>Critical Issues</div>
                  </div>
                  <div className={`card ${styles.summaryCard}`}>
                    <div className={styles.summaryNum} style={{ color: "#fbbf24" }}>
                      {issueCount}
                    </div>
                    <div className={styles.summaryLabel}>Total Issues</div>
                  </div>
                  <div className={`card ${styles.summaryCard}`} style={{ gridColumn: "1/-1" }}>
                    <div className={styles.summaryNum} style={{ color: "#34d399", fontSize: "1.4rem" }}>
                      {result.before_after?.improvement ?? "—"}
                    </div>
                    <div className={styles.summaryLabel}>Est. Improvement</div>
                  </div>
                </div>
              </div>

              {/* Tab navigation */}
              <div className={styles.tabs} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                  {[
                    { key: "ai",      label: "AI Analysis" },
                    { key: "issues",  label: `Issues (${issueCount})` },
                    { key: "compare", label: "Before / After" },
                    { key: "plan",    label: "Execution Plan" },
                  ].map(t => (
                    <button
                      key={t.key}
                      id={`tab-${t.key}`}
                      className={`${styles.tab} ${activeTab === t.key ? styles.tabActive : ""}`}
                      onClick={() => setActiveTab(t.key as any)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <ExportButtons query={query} result={result} />
              </div>

              {/* Tab content */}
              <div className={`card ${styles.tabContent}`}>
                {activeTab === "ai" && result.ai_explanation && (
                  <AIExplanation explanation={result.ai_explanation} originalQuery={query} />
                )}
                {activeTab === "issues" && (
                  <IssueList issues={result.issues} />
                )}
                {activeTab === "compare" && result.before_after && (
                  <BeforeAfter data={result.before_after} />
                )}
                {activeTab === "plan" && (
                  <ExplainPlan plan={result.explain_plan} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className={styles.footer}>
        <span>QueryMind AI — Built for Hackathon 2026</span>
        <span>SQLite · FastAPI · Groq LLM · Next.js</span>
      </footer>
    </main>
  );
}
