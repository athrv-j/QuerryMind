"use client";
import styles from "./BeforeAfter.module.css";

interface Metrics { cost: number; rows: string; speed: string; }
interface Props {
  data: { before: Metrics; after: Metrics; improvement: string };
}

export default function BeforeAfter({ data }: Props) {
  const { before, after, improvement } = data;

  const rows = [
    { metric: "Query Cost", before: before.cost.toLocaleString(), after: after.cost.toLocaleString(), unit: "pts" },
    { metric: "Rows Scanned", before: before.rows, after: after.rows, unit: "" },
    { metric: "Estimated Speed", before: before.speed, after: after.speed, unit: "" },
    { metric: "Index Used", before: "None", after: "Yes", unit: "" },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.side}>
          <span className={styles.beforeBadge}>BEFORE</span>
          <span className={styles.sideLabel}>Without Optimization</span>
        </div>
        <div className={styles.arrow}>→</div>
        <div className={styles.side}>
          <span className={styles.afterBadge}>AFTER</span>
          <span className={styles.sideLabel}>With Optimization</span>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className="data-table" style={{ tableLayout: "fixed" }}>
          <thead>
            <tr>
              <th>Metric</th>
              <th style={{ color: "#f87171" }}>Before</th>
              <th style={{ color: "#34d399" }}>After</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td style={{ color: "#94a3b8" }}>{r.metric}</td>
                <td style={{ color: "#f87171", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
                  {r.before}{r.unit && <span style={{ fontSize: "0.7rem", opacity: 0.6, marginLeft: 2 }}>{r.unit}</span>}
                </td>
                <td style={{ color: "#34d399", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
                  {r.after}{r.unit && <span style={{ fontSize: "0.7rem", opacity: 0.6, marginLeft: 2 }}>{r.unit}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.improvement}>
        <span className={styles.improvLabel}>Estimated Improvement</span>
        <span className={styles.improvValue}>{improvement}</span>
        <span className={styles.improvSub}>reduction in execution cost</span>
      </div>
    </div>
  );
}
