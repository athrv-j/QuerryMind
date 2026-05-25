"use client";
import styles from "./IssueList.module.css";

interface Issue {
  severity: "critical" | "warning" | "info";
  code: string;
  title: string;
  description: string;
  impact: string;
}

interface Props {
  issues: Issue[];
}

const severityConfig = {
  critical: { label: "Critical", icon: "⬡", class: "badge-critical" },
  warning:  { label: "Warning",  icon: "△", class: "badge-warning" },
  info:     { label: "Info",     icon: "○", class: "badge-info" },
};

export default function IssueList({ issues }: Props) {
  if (issues.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>✓</div>
        <div className={styles.emptyTitle}>No Issues Detected</div>
        <div className={styles.emptyDesc}>This query looks well-optimized!</div>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {issues.map((issue, i) => {
        const cfg = severityConfig[issue.severity] ?? severityConfig.info;
        return (
          <div
            key={i}
            className={`${styles.item} ${styles[issue.severity]}`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className={styles.itemHeader}>
              <span className={`badge ${cfg.class}`}>
                {cfg.label}
              </span>
              <span className={styles.code}>{issue.code}</span>
            </div>
            <div className={styles.title}>{issue.title}</div>
            <div className={styles.desc}>{issue.description}</div>
            <div className={styles.impact}>
              <span className={styles.impactLabel}>Impact:</span> {issue.impact}
            </div>
          </div>
        );
      })}
    </div>
  );
}
