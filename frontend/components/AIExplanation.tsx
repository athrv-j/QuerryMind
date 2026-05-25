"use client";
import { useState } from "react";
import styles from "./AIExplanation.module.css";

interface IndexRec { sql: string; reason: string; }
interface Props {
  explanation: {
    headline: string;
    explanation: string;
    bottlenecks: string[];
    optimized_query: string;
    index_recommendations: IndexRec[];
    performance_prediction: string;
    beginner_tip: string;
  };
  originalQuery: string;
}

export default function AIExplanation({ explanation, originalQuery }: Props) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className={styles.container}>
      {/* Headline */}
      <div className={styles.headline}>
        <span className={styles.aiTag}>AI</span>
        <p>{explanation.headline}</p>
      </div>

      {/* Explanation */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>
          Why This Query Is Slow
        </h3>
        <p className={styles.text}>{explanation.explanation}</p>
      </div>

      {/* Bottlenecks */}
      {explanation.bottlenecks?.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2.5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4m0 4h.01"/></svg>
            Bottlenecks Identified
          </h3>
          <ul className={styles.bottlenecks}>
            {explanation.bottlenecks.map((b, i) => (
              <li key={i} className={styles.bottleneck}>{b}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Optimized Query */}
      {explanation.optimized_query && (
        <div className={styles.section}>
          <div className={styles.sectionHeaderRow}>
            <h3 className={styles.sectionTitle}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              Optimized Query
            </h3>
            <button
              className="btn-ghost"
              id="copy-optimized-btn"
              onClick={() => copy(explanation.optimized_query, "opt")}
            >
              {copied === "opt" ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="code-block">{explanation.optimized_query}</div>
        </div>
      )}

      {/* Index Recommendations */}
      {explanation.index_recommendations?.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="2.5"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
            Index Recommendations
          </h3>
          <div className={styles.indexList}>
            {explanation.index_recommendations.map((rec, i) => (
              <div key={i} className={styles.indexCard}>
                <div className={styles.indexHeader}>
                  <span className={styles.indexNum}>INDEX {i + 1}</span>
                  <button
                    className="btn-ghost"
                    id={`copy-index-${i}`}
                    onClick={() => copy(rec.sql, `idx-${i}`)}
                    style={{ padding: "4px 10px", fontSize: "0.72rem" }}
                  >
                    {copied === `idx-${i}` ? "Copied!" : "Copy SQL"}
                  </button>
                </div>
                <div className="code-block" style={{ padding: "10px 14px", marginTop: "8px" }}>{rec.sql}</div>
                <p className={styles.indexReason}>{rec.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Prediction */}
      <div className={styles.prediction}>
        <span className={styles.predIcon}>⚡</span>
        <div>
          <div className={styles.predTitle}>Performance Prediction</div>
          <div className={styles.predText}>{explanation.performance_prediction}</div>
        </div>
      </div>

      {/* Beginner Tip */}
      {explanation.beginner_tip && (
        <div className={styles.tip}>
          <span className={styles.tipIcon}>💡</span>
          <div>
            <span className={styles.tipLabel}>Beginner Tip: </span>
            {explanation.beginner_tip}
          </div>
        </div>
      )}
    </div>
  );
}
