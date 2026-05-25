# QueryMind AI — How It Works

QueryMind AI is a full-stack web application designed to help developers optimize their SQL queries. It acts as an intelligent assistant that detects performance bottlenecks, explains them in plain English, and provides actionable recommendations.

Here is a comprehensive breakdown of the system architecture and how everything fits together.

---

## 1. System Architecture

The project follows a classic modern web stack (Next.js + FastAPI) augmented with an AI layer.

```mermaid
graph TD
    User([User]) -->|Pastes SQL Query| Frontend
    Frontend[Next.js UI] -->|POST /api/analyze| Backend
    
    subgraph Backend [FastAPI Server]
        API[API Router]
        RuleEngine[Rule-Based Engine]
        DB[DB Connector]
        AI[AI Engine - Groq]
        
        API --> RuleEngine
        RuleEngine <--> DB
        API --> AI
    end
    
    DB <--> SQLite[(SQLite Database)]
    AI <--> GroqAPI((Groq LLM API))
    
    Backend -->|JSON Response| Frontend
    Frontend -->|Visualizes Results| User
```

---

## 2. Core Components

### 🎨 The Frontend (Next.js & React)
* **Path:** `frontend/app/page.tsx`, `frontend/components/*`
* **Role:** Provides the beautiful, dark-themed user interface. It handles user input (the SQL query) and visualizes the analysis results returned by the backend.
* **Key Features:**
  * **Code Editor:** A syntax-highlighted editor for writing or pasting SQL queries.
  * **Sample Queries:** Pre-built examples demonstrating common SQL anti-patterns (e.g., Full Table Scan, SELECT *).
  * **Score Ring:** An animated SVG component that visually displays the optimization score (0-100) based on severity deductions.
  * **Tabbed Results:** Organizes the output into AI Explanations, specific issues, Before/After performance metrics, and the raw execution plan.

### ⚙️ The Backend (FastAPI)
* **Path:** `backend/main.py`
* **Role:** The orchestration layer. It receives the query from the frontend, coordinates the analysis, talks to the database, calls the AI, and formats the final JSON response.
* **Why FastAPI?** It's extremely fast, native to Python (great for AI/Data tools), and provides automatic API validation and documentation.

### 🧠 The Rule-Based Engine
* **Path:** `backend/analyzer.py`
* **Role:** The first line of defense. Before sending anything to the AI, this engine uses regular expressions (regex) to quickly scan the SQL query for known bad practices.
* **What it detects:**
  * **`SELECT *` Usage:** Fetching all columns unnecessarily.
  * **Missing `WHERE` Clause:** Which leads to scanning the entire table.
  * **Leading Wildcards (`LIKE '%value'`):** Which disables indexes.
  * **Cartesian JOINs:** Missing `ON` conditions causing explosive row counts.
  * **Correlated Subqueries:** Subqueries inside `SELECT` causing N+1 performance issues.
* **Scoring:** It assigns a score out of 100, deducting points based on the severity of the detected issues (critical = -25, warning = -10).

### 🗄️ The Database (SQLite)
* **Path:** `backend/db_connector.py`, `backend/schema_seeder.py`
* **Role:** A self-contained, file-based database containing realistic fake data (~622,000 rows across tables like `users`, `orders`, `transactions`).
* **The Magic trick (`EXPLAIN QUERY PLAN`):** When the backend analyzes a query, it asks SQLite for the execution plan using `EXPLAIN QUERY PLAN`. This tells us *how* the database intends to execute the query (e.g., by scanning the whole table or by using an index). The rule engine parses this output to find issues like "SCAN table" (Full Table Scan).

### 🤖 The AI Layer (Groq)
* **Path:** `backend/ai_engine.py`
* **Role:** Translates technical database jargon into plain English explanations and recommendations.
* **How it works:**
  1. The backend gathers the original query, the detected rule violations, the raw execution plan, and generated index suggestions.
  2. It constructs a highly specific "prompt" containing all this context.
  3. It sends this prompt to the Groq API (using the extremely fast Llama 3 model).
  4. The LLM is instructed to respond strictly in JSON format, providing a punchy headline, a beginner-friendly explanation, the optimized query, and performance predictions.

---

## 3. The Step-by-Step Workflow

When a user clicks "Analyze Query", here is exactly what happens behind the scenes:

1. **Request:** The Next.js frontend sends a `POST /api/analyze` request to FastAPI with the SQL string.
2. **Rule Analysis:** The `SQLAnalyzer` (`analyzer.py`) scans the string using regex to find structural issues.
3. **Execution Plan:** The backend connects to the SQLite database and runs `EXPLAIN QUERY PLAN <query>`. It parses the result to see if full table scans are happening.
4. **Scoring & Suggestions:** The rule engine computes a score based on the findings and generates standard index creation scripts (`CREATE INDEX...`) based on the columns used in `WHERE`, `JOIN`, or `ORDER BY` clauses.
5. **AI Prompting:** The `AIEngine` takes all the findings (issues, plan, score, suggestions) and asks the Groq LLM to summarize it in plain English.
6. **Response:** FastAPI combines the rule engine data and the AI data into a single JSON object and returns it.
7. **Visualization:** The Next.js frontend receives the JSON and updates the UI (animating the score ring, displaying the AI text, showing the before/after metrics).

## 4. Why This Approach is Powerful

This hybrid approach (Rule Engine + AI) is crucial for a robust application:
* **Deterministic Rules:** The rule engine guarantees we catch specific anti-patterns instantly and reliably without relying on AI hallucination.
* **Real Database Context:** Running `EXPLAIN` against a real database provides ground truth about indexes and scans.
* **AI Empathy:** The LLM bridges the gap between raw database metrics and human understanding, making the tool accessible to junior developers.
