"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./ScoreRing.module.css";

interface Props {
  score: number;
  breakdown: { index_usage: number; query_complexity: number; join_efficiency: number };
}

function getScoreColor(score: number) {
  if (score >= 80) return "#34d399";
  if (score >= 50) return "#fbbf24";
  return "#f87171";
}

function getScoreLabel(score: number) {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 50) return "Needs Work";
  if (score >= 25) return "Poor";
  return "Critical";
}

function AnimatedScore({ target }: { target: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let current = 0;
    const step = Math.ceil(target / 40);
    const id = setInterval(() => {
      current = Math.min(current + step, target);
      setVal(current);
      if (current >= target) clearInterval(id);
    }, 18);
    return () => clearInterval(id);
  }, [target]);
  return <>{val}</>;
}

export default function ScoreRing({ score, breakdown }: Props) {
  const [hoveredMetric, setHoveredMetric] = useState<string | null>(null);
  
  const color = getScoreColor(score);
  const label = getScoreLabel(score);
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  const metrics = [
    { label: "Index Usage", value: breakdown.index_usage, max: 10, color: "#a78bfa", key: "index" },
    { label: "Query Complexity", value: breakdown.query_complexity, max: 10, color: "#22d3ee", key: "complexity" },
    { label: "Join Efficiency", value: breakdown.join_efficiency, max: 10, color: "#34d399", key: "join" },
  ];

  // Dynamically change ring text and color based on hovered metric item
  const activeMetric = hoveredMetric ? metrics.find(m => m.key === hoveredMetric) : null;
  const activeColor = activeMetric ? activeMetric.color : color;
  const activeLabel = activeMetric ? activeMetric.label : label;
  
  const ringOffset = activeMetric 
    ? circ - ((activeMetric.value / activeMetric.max) * circ)
    : offset;

  return (
    <div className={styles.container}>
      <div className={styles.ring}>
        <svg width="140" height="140" viewBox="0 0 140 140">
          {/* Track */}
          <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
          {/* Progress */}
          <circle
            cx="70" cy="70" r={r}
            fill="none"
            stroke={activeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={ringOffset}
            transform="rotate(-90 70 70)"
            style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.4s" }}
          />
          {/* Glow */}
          <circle
            cx="70" cy="70" r={r}
            fill="none"
            stroke={activeColor}
            strokeWidth="2"
            strokeDasharray={circ}
            strokeDashoffset={ringOffset}
            transform="rotate(-90 70 70)"
            style={{ filter: `blur(6px)`, opacity: 0.6, transition: "stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.4s" }}
          />
        </svg>
        <div className={styles.ringCenter}>
          <span className={styles.scoreNum} style={{ color: activeColor, transition: "color 0.4s" }}>
            {activeMetric ? (
              <AnimatedScore target={activeMetric.value * 10} />
            ) : (
              <AnimatedScore target={score} />
            )}
          </span>
          <span className={styles.scoreOf}>/100</span>
          <span className={styles.scoreLabel} style={{ color: activeColor, transition: "color 0.4s", fontSize: activeMetric ? "0.65rem" : "0.75rem", whiteSpace: "nowrap" }}>
            {activeLabel}
          </span>
        </div>
      </div>

      <div className={styles.metrics}>
        {metrics.map(m => (
          <div 
            key={m.label} 
            className={`${styles.metric} ${hoveredMetric && hoveredMetric !== m.key ? styles.metricDimmed : ""}`}
            onMouseEnter={() => setHoveredMetric(m.key)}
            onMouseLeave={() => setHoveredMetric(null)}
            style={{ 
              cursor: "pointer", 
              transition: "opacity 0.2s, transform 0.2s",
              transform: hoveredMetric === m.key ? "translateX(4px)" : "none"
            }}
          >
            <div className={styles.metricHeader}>
              <span className={styles.metricLabel}>{m.label}</span>
              <span className={styles.metricValue} style={{ color: m.color }}>{m.value}/{m.max}</span>
            </div>
            <div className={styles.metricBar}>
              <div
                className={styles.metricFill}
                style={{
                  width: `${(m.value / m.max) * 100}%`,
                  background: m.color,
                  boxShadow: hoveredMetric === m.key ? `0 0 12px ${m.color}` : `0 0 8px ${m.color}60`,
                  transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)"
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
