"use client";
import { useState, useRef } from "react";
import styles from "./QueryEditor.module.css";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onAnalyze: () => void;
  loading: boolean;
}

const KEYWORDS = ["SELECT", "FROM", "WHERE", "JOIN", "ON", "ORDER", "BY", "GROUP", "HAVING", "LIMIT",
  "INSERT", "UPDATE", "DELETE", "CREATE", "INDEX", "TABLE", "AND", "OR", "NOT", "IN", "IS", "NULL",
  "LIKE", "BETWEEN", "EXISTS", "DISTINCT", "AS", "INNER", "LEFT", "RIGHT", "OUTER", "FULL", "UNION",
  "COUNT", "SUM", "AVG", "MAX", "MIN", "EXPLAIN", "ANALYZE", "USING"];

function highlight(sql: string) {
  const regex = new RegExp(`\\b(${KEYWORDS.join("|")})\\b`, "gi");
  return sql.replace(regex, '<span class="kw">$1</span>');
}

export default function QueryEditor({ value, onChange, onAnalyze, loading }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onAnalyze();
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = textareaRef.current!;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newVal = value.substring(0, start) + "  " + value.substring(end);
      onChange(newVal);
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = start + 2; });
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.dots}>
          <span className={styles.dot} style={{ background: "#ef4444" }} />
          <span className={styles.dot} style={{ background: "#fbbf24" }} />
          <span className={styles.dot} style={{ background: "#34d399" }} />
        </div>
        <span className={styles.label}>query.sql</span>
        <div className={styles.hint}>Ctrl + Enter to analyze</div>
      </div>

      <div className={styles.editorArea}>
        {/* Syntax-highlighted overlay */}
        <div
          className={styles.highlight}
          aria-hidden
          dangerouslySetInnerHTML={{ __html: highlight(value) + "<br/>" }}
        />
        {/* Actual textarea */}
        <textarea
          ref={textareaRef}
          id="sql-query-input"
          className={styles.textarea}
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={"-- Paste your SQL query here\nSELECT * FROM orders WHERE customer_id = 100;"}
          spellCheck={false}
          autoComplete="off"
          rows={10}
        />
      </div>

      <div className={styles.footer}>
        <span className={styles.charCount}>{value.length} chars</span>
        <button
          id="analyze-btn"
          className="btn-primary"
          onClick={onAnalyze}
          disabled={loading || !value.trim()}
        >
          {loading ? (
            <>
              <span className="spinner" />
              Analyzing...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              Analyze Query
            </>
          )}
        </button>
      </div>
    </div>
  );
}
