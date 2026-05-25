"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "../page.module.css"; // Reuse general layouts

interface HistoryItem {
  id: number;
  original_query: string;
  score: number;
  improvement: string;
  created_at: string;
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("querymind_token");
    const email = localStorage.getItem("querymind_user");
    if (!token || !email) {
      router.push("/login");
      return;
    }
    setUserEmail(email);

    async function fetchHistory() {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/history/${email}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setHistory(data.history);
        }
      } catch (err) {
        console.error("Failed to fetch history:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [router]);

  const handleSignOut = () => {
    localStorage.removeItem("querymind_token");
    localStorage.removeItem("querymind_user");
    router.push("/login");
  };

  return (
    <main className={styles.main}>
      {/* Navigation */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </div>
            <Link href="/" style={{ textDecoration: "none", color: "inherit" }}>
              <span>QueryMind <strong>AI</strong></span>
            </Link>
          </div>
          <div className={styles.navLinks}>
            <Link href="/dashboard" className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem", textDecoration: "none" }}>Dashboard</Link>
            <Link href="/" className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem", textDecoration: "none" }}>Optimizer</Link>
            <div className={styles.navDivider}></div>
            {userEmail && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className={styles.navUser}>{userEmail}</span>
                <button onClick={handleSignOut} className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem" }}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <section className={styles.hero} style={{ paddingBottom: "20px" }}>
        <h1 className={styles.heroTitle}>
          Optimization <span className="gradient-text">History</span>
        </h1>
        <p className={styles.heroSub}>
          Review your previously optimized queries and track performance scores over time.
        </p>
      </section>

      <div className="container" style={{ width: "100%", maxWidth: "1000px", zIndex: 10 }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
            <div className="spinner" style={{ width: "40px", height: "40px" }}></div>
          </div>
        ) : history.length === 0 ? (
          <div className="card fade-in" style={{ padding: "40px", textAlign: "center", background: "var(--bg-card)" }}>
            <h3 style={{ marginBottom: "12px", color: "var(--text-primary)" }}>No History Found</h3>
            <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
              You haven't optimized any queries yet. Head back to the optimizer and run some queries!
            </p>
            <Link href="/" className="btn-primary" style={{ textDecoration: "none" }}>Go to Optimizer</Link>
          </div>
        ) : (
          <div className="card fade-in" style={{ overflow: "hidden", border: "1px solid var(--border-subtle)" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Query Preview</th>
                  <th>Score</th>
                  <th>Improvement</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.created_at).toLocaleDateString()}</td>
                    <td>
                      <code style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--cyan-300)",
                        background: "rgba(0,0,0,0.2)",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "0.85rem",
                        display: "inline-block",
                        maxWidth: "400px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}>
                        {item.original_query}
                      </code>
                    </td>
                    <td>
                      <span className={`tag ${item.score >= 80 ? 'tag-good' : item.score >= 50 ? 'tag-warning' : 'tag-critical'}`}>
                        {item.score}/100
                      </span>
                    </td>
                    <td className="text-green" style={{ fontWeight: 600 }}>{item.improvement}</td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        onClick={() => {
                          // Redirect to optimizer with query preloaded
                          const encodedQuery = encodeURIComponent(item.original_query);
                          router.push(`/?query=${encodedQuery}`);
                        }}
                        className="btn-ghost"
                        style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                      >
                        Re-run
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
