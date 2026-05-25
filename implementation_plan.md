# QueryMind AI — Implementation Plan

## Overview

Build a full-stack **AI-powered SQL query optimizer** called **QueryMind AI** for a hackathon demo.
The system analyzes SQL queries, reads execution plans, detects bottlenecks, recommends optimizations, and explains results in plain English using a hybrid AI architecture (rule engine + LLM).

---

## User Review Required

> [!IMPORTANT]
> **API Key Choice**: The AI layer needs an LLM. The plan defaults to **Groq (free, fast)** since you've used it in past projects. Let me know if you prefer OpenAI or another provider.

> [!IMPORTANT]
> **Database Connectivity**: The full EXPLAIN ANALYZE flow requires a live PostgreSQL connection. For the hackathon demo, we can pre-populate a **sample PostgreSQL DB with fake data** (users, orders, products, transactions). If you don't have PostgreSQL installed locally, we can also simulate EXPLAIN output so the demo still works without a live DB.

> [!WARNING]
> **Tech Stack Decision**: The plan uses **Next.js (React)** for frontend instead of Streamlit, for a much more premium, visually impressive UI that will wow judges. FastAPI handles the backend. Let me know if you prefer Streamlit.

---

## Open Questions

> [!NOTE]
> 1. Do you have a **Groq API key** ready? (From your past AI Debate project)
> 2. Do you have **PostgreSQL** installed? Or should we simulate EXPLAIN output?
> 3. Any specific color theme / branding preference for the UI?

---

## Proposed Architecture

```
Next.js Frontend  ←→  FastAPI Backend  ←→  PostgreSQL DB
                            ↓
                   Rule-Based Engine
                            ↓
                   Groq LLM (AI Layer)
                            ↓
                   Response → Frontend
```

---

## Proposed Changes

### Project Structure

```
e:/STUDY/AI HACKATHON/
├── frontend/           # Next.js app
│   ├── app/
│   │   ├── page.tsx          # Main landing + query input
│   │   ├── analyze/page.tsx  # Analysis results page
│   │   └── layout.tsx
│   ├── components/
│   │   ├── QueryEditor.tsx
│   │   ├── AnalysisPanel.tsx
│   │   ├── ScoreCard.tsx
│   │   ├── SuggestionCard.tsx
│   │   └── BeforeAfterTable.tsx
│   └── package.json
│
├── backend/            # FastAPI app
│   ├── main.py               # FastAPI entry point
│   ├── analyzer.py           # Rule-based SQL analyzer
│   ├── db_connector.py       # PostgreSQL + EXPLAIN runner
│   ├── ai_engine.py          # Groq LLM integration
│   ├── schema_seeder.py      # Generate fake data
│   └── requirements.txt
│
└── README.md
```

---

### Backend — FastAPI

#### [NEW] `backend/main.py`
- `POST /api/analyze` — receives SQL query, runs analysis pipeline, returns JSON
- `GET /api/health` — health check
- `GET /api/sample-queries` — returns pre-built slow queries for demo

#### [NEW] `backend/analyzer.py` — Rule-Based Engine
Detects:
- `SELECT *` usage
- Missing WHERE clause
- Missing index on filtered columns (heuristic)
- Cartesian JOINs (JOIN without ON clause)
- Non-sargable predicates (`WHERE UPPER(col) = ...`)
- Nested subqueries in SELECT
- ORDER BY without LIMIT on large tables
- LIKE with leading wildcard (`LIKE '%value'`)

Computes **Optimization Score** (0–100) based on severity.

#### [NEW] `backend/db_connector.py`
- Connects to PostgreSQL via `psycopg2`
- Runs `EXPLAIN (ANALYZE, FORMAT JSON)` on the query
- Falls back to **simulated EXPLAIN** if no DB connection

#### [NEW] `backend/ai_engine.py` — Groq LLM Layer
- Sends structured context (query + detected issues + EXPLAIN nodes) to Groq
- Returns:
  - Natural language explanation of bottlenecks
  - Specific index recommendations (with SQL)
  - Optimized query rewrite
  - Performance prediction narrative

#### [NEW] `backend/schema_seeder.py`
- Creates tables: `users`, `orders`, `products`, `order_items`, `transactions`
- Populates with ~500K–1M rows using `faker`
- Intentionally leaves key columns un-indexed for demo purposes

---

### Frontend — Next.js

#### [NEW] `frontend/app/page.tsx` — Main Page
- Hero section with **QueryMind AI** branding
- SQL query editor (Monaco or CodeMirror for syntax highlighting)
- "Analyze Query" CTA button
- Sample slow queries quick-load panel (3–4 presets)

#### [NEW] `frontend/components/AnalysisPanel.tsx`
- Left column: detected issues list (with severity badges)
- Right column: AI explanation card
- Optimization Score ring/gauge (animated)

#### [NEW] `frontend/components/SuggestionCard.tsx`
- Index recommendation with copy-to-clipboard SQL
- Optimized query rewrite with diff highlighting

#### [NEW] `frontend/components/BeforeAfterTable.tsx`
- Before vs After comparison table:
  | Metric | Before | After |
  | Cost | 1200 | 220 |
  | Rows Scanned | 2M | 18K |
  | Speed | Slow | Fast |

#### [NEW] `frontend/components/ScoreCard.tsx`
- Animated score breakdown:
  - Index Usage
  - Query Complexity
  - Join Efficiency
  - Overall Score

---

## Visual Design

- **Color Palette**: Deep dark background (`#0a0a0f`), electric indigo/violet accents (`#7c3aed`), cyan highlights (`#06b6d4`)
- **Typography**: Inter + JetBrains Mono (for SQL)
- **Effects**: Glassmorphism cards, gradient borders, subtle particle background
- **Animations**: Score counter animation, streaming AI response effect, issue highlight pulse

---

## Demo Flow (For Judges)

1. User lands on QueryMind AI homepage
2. Clicks "Try a slow query" → loads pre-built bad query
3. Hits "Analyze" → loading animation plays
4. Results appear:
   - Issues detected (red badges)
   - AI explanation (streaming text effect)
   - Optimization score (animated counter)
   - Index recommendation (SQL card)
   - Before/After comparison table
5. User clicks "Apply Fix" → re-runs analysis → score jumps to 95/100
6. Judges are impressed ✨

---

## Verification Plan

### Automated
- `cd backend && uvicorn main:app --reload` → verify `/api/analyze` responds correctly
- `cd frontend && npm run dev` → verify UI renders without errors
- Test with 5 sample queries (good, bad, mixed)

### Manual Visual Check
- Verify score animation works
- Verify AI response renders
- Verify Before/After table populates
- Verify mobile responsiveness

---

## Implementation Order

1. Backend scaffolding + rule engine (analyzer.py)
2. Groq AI integration (ai_engine.py)
3. PostgreSQL connector + seeder
4. FastAPI routes (main.py)
5. Next.js frontend + UI components
6. Polish + demo presets
