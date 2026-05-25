"use client";
import styles from "./ExplainPlan.module.css";

interface PlanRow { id: number; parent: number; notused: number; detail: string; }
interface Props { plan: PlanRow[]; }

function classifyRow(detail: string) {
  if (detail.includes("USING INDEX") || detail.includes("SEARCH")) return "good";
  if (detail.includes("SCAN")) return "bad";
  return "neutral";
}

export default function ExplainPlan({ plan }: Props) {
  return (
    <div className={styles.container}>
      <div className={styles.planLabel}>EXPLAIN QUERY PLAN</div>
      {plan.map((row, i) => {
        const cls = classifyRow(row.detail);
        return (
          <div key={i} className={`${styles.row} ${styles[cls]}`}>
            <span className={styles.icon}>
              {cls === "good" ? "⚡" : cls === "bad" ? "⚠" : "→"}
            </span>
            <span className={styles.detail}>{row.detail}</span>
          </div>
        );
      })}
      {plan.length === 0 && (
        <div className={styles.empty}>No execution plan available</div>
      )}
    </div>
  );
}
