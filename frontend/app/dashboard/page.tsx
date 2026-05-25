"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "../page.module.css";

interface TrendItem {
  score: number;
  created_at: string;
}

interface AnalyticsStats {
  total_optimized: number;
  avg_score: number;
  history_trend: TrendItem[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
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

    async function fetchAnalytics() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/analytics");
        const data = await res.json();
        if (res.ok && data.success) {
          setStats(data.stats);
        }
      } catch (err) {
        console.error("Failed to fetch analytics stats:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [router]);

  const handleSignOut = () => {
    localStorage.removeItem("querymind_token");
    localStorage.removeItem("querymind_user");
    router.push("/login");
  };

  // Generate SVG path for trend chart
  const renderTrendChart = () => {
    if (!stats || stats.history_trend.length < 2) {
      return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "200px", color: "var(--text-secondary)" }}>
          Optimize more queries to populate the performance trend chart.
        </div>
      );
    }

    const width = 600;
    const height = 200;
    const paddingX = 40;
    const paddingY = 30;

    const points = stats.history_trend.map((item, index) => {
      const x = paddingX + (index / (stats.history_trend.length - 1)) * (width - paddingX * 2);
      const y = height - paddingY - (item.score / 100) * (height - paddingY * 2);
      return { x, y, score: item.score };
    });

    const pathData = `M ${points[0].x} ${points[0].y} ` + 
      points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");

    const areaData = `${pathData} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

    return (
      <div style={{ position: "relative", width: "100%", overflowX: "auto" }}>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="220" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--purple-500)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--purple-500)" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--purple-400)" />
              <stop offset="100%" stopColor="var(--cyan-400)" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(val => {
            const y = height - paddingY - (val / 100) * (height - paddingY * 2);
            return (
              <g key={val}>
                <line x1={paddingX} y1={y} x2={width - paddingX} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                <text x={paddingX - 10} y={y + 4} fill="var(--text-muted)" fontSize="10" textAnchor="end">{val}</text>
              </g>
            );
          })}

          {/* Filled Area */}
          <path d={areaData} fill="url(#chartGradient)" />

          {/* Glowing Line */}
          <path d={pathData} fill="none" stroke="url(#lineGradient)" strokeWidth="3" filter="url(#glow)" />

          {/* Points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="5" fill="var(--cyan-400)" stroke="var(--bg-surface)" strokeWidth="2" />
              <text x={p.x} y={p.y - 12} fill="var(--text-primary)" fontSize="10" fontWeight="bold" textAnchor="middle">
                {p.score}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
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
            <Link href="/" className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem", textDecoration: "none" }}>Optimizer</Link>
            <Link href="/history" className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem", textDecoration: "none" }}>History</Link>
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
          Analytics <span className="gradient-text">Dashboard</span>
        </h1>
        <p className={styles.heroSub}>
          Monitor query efficiency metrics and visualize performance optimization scores.
        </p>
      </section>

      <div className="container" style={{ width: "100%", maxWidth: "1000px", zIndex: 10 }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
            <div className="spinner" style={{ width: "40px", height: "40px" }}></div>
          </div>
        ) : !stats ? (
          <div className="card fade-in" style={{ padding: "40px", textAlign: "center" }}>
            <h3>Error Loading Stats</h3>
          </div>
        ) : (
          <div className="flex flex-col gap-6 w-full">
            {/* Top Cards Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px", width: "100%" }}>
              <div className="card p-6 card-glow" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="text-secondary" style={{ fontSize: "0.9rem" }}>Total Optimized</span>
                  <div style={{ color: "var(--purple-400)" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                  </div>
                </div>
                <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--text-primary)" }}>
                  {stats.total_optimized}
                </div>
                <span className="text-muted" style={{ fontSize: "0.8rem" }}>Queries optimized platform-wide</span>
              </div>

              <div className="card p-6 card-glow" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="text-secondary" style={{ fontSize: "0.9rem" }}>Average Query Score</span>
                  <div style={{ color: "var(--cyan-400)" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                </div>
                <div style={{ fontSize: "2.5rem", fontWeight: 800, color: stats.avg_score >= 80 ? "var(--green-400)" : stats.avg_score >= 50 ? "var(--amber-400)" : "var(--red-400)" }}>
                  {stats.avg_score}/100
                </div>
                <span className="text-muted" style={{ fontSize: "0.8rem" }}>Average score of processed queries</span>
              </div>
            </div>

            {/* Chart Card */}
            <div className="card p-6" style={{ width: "100%" }}>
              <h3 className="mb-4" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span className="gradient-text">Performance Trend</span>
              </h3>
              {renderTrendChart()}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
