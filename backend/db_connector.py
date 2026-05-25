import sqlite3
import os
import re

DB_PATH = os.path.join(os.path.dirname(__file__), "querymind.db")


class DBConnector:
    def __init__(self, db_path: str = DB_PATH):
        self.db_path = db_path
        self._init_app_users()
        self._init_query_history()

    def get_connection(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def get_explain_plan(self, query: str) -> list:
        """Run EXPLAIN QUERY PLAN and return parsed rows."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(f"EXPLAIN QUERY PLAN {query}")
                rows = cursor.fetchall()
                return [{"id": r[0], "parent": r[1], "notused": r[2], "detail": r[3]} for r in rows]
        except Exception as e:
            return self._simulate_explain(query)

    def _simulate_explain(self, query: str) -> list:
        """Fallback simulated EXPLAIN for queries that can't run."""
        tables = re.findall(r"FROM\s+(\w+)", query, re.IGNORECASE)
        has_where = bool(re.search(r"\bWHERE\b", query, re.IGNORECASE))
        result = []
        for i, table in enumerate(tables):
            result.append({
                "id": i + 2, "parent": 0, "notused": 0,
                "detail": f"SCAN {table} (simulated — no index detected)"
            })
        if not result:
            result = [{"id": 2, "parent": 0, "notused": 0, "detail": "SCAN (simulated)"}]
        return result

    def table_exists(self, table_name: str) -> bool:
        try:
            with self.get_connection() as conn:
                cur = conn.cursor()
                cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name=?", (table_name,))
                return cur.fetchone() is not None
        except Exception:
            return False

    def get_table_stats(self) -> dict:
        """Return approximate row counts for demo tables."""
        tables = ["users", "orders", "products", "transactions"]
        stats = {}
        try:
            with self.get_connection() as conn:
                cur = conn.cursor()
                for t in tables:
                    try:
                        cur.execute(f"SELECT COUNT(*) FROM {t}")
                        stats[t] = cur.fetchone()[0]
                    except Exception:
                        stats[t] = 0
        except Exception:
            pass
        return stats

    def _init_app_users(self):
        import hashlib
        try:
            with self.get_connection() as conn:
                cur = conn.cursor()
                cur.execute("""
                    CREATE TABLE IF NOT EXISTS app_users (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        email TEXT UNIQUE NOT NULL,
                        password_hash TEXT NOT NULL,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                    )
                """)
                conn.commit()

                # ── Seed demo accounts (INSERT OR IGNORE = safe to call repeatedly) ──
                demo_accounts = [
                    ("demo@querymind.ai", "demo1234"),
                    ("admin@querymind.ai", "admin123"),
                    ("judge@hackathon.com", "judge2026"),
                ]
                for email, password in demo_accounts:
                    pwd_hash = hashlib.sha256(password.encode()).hexdigest()
                    cur.execute(
                        "INSERT OR IGNORE INTO app_users (email, password_hash) VALUES (?, ?)",
                        (email, pwd_hash)
                    )
                conn.commit()
                print("[✓] Demo accounts ready")
        except Exception as e:
            print(f"Error initializing app_users table: {e}")

    def create_app_user(self, email: str, password_hash: str) -> bool:
        try:
            with self.get_connection() as conn:
                cur = conn.cursor()
                cur.execute(
                    "INSERT INTO app_users (email, password_hash) VALUES (?, ?)",
                    (email, password_hash)
                )
                conn.commit()
                return True
        except sqlite3.IntegrityError:
            return False
        except Exception:
            return False

    def get_app_user(self, email: str):
        try:
            with self.get_connection() as conn:
                cur = conn.cursor()
                cur.execute("SELECT id, email, password_hash FROM app_users WHERE email = ?", (email,))
                return cur.fetchone()
        except Exception:
            return None

    def _init_query_history(self):
        try:
            with self.get_connection() as conn:
                cur = conn.cursor()
                cur.execute("""
                    CREATE TABLE IF NOT EXISTS query_history (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_email TEXT NOT NULL,
                        original_query TEXT NOT NULL,
                        score INTEGER NOT NULL,
                        improvement TEXT,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                    )
                """)
                conn.commit()
        except Exception as e:
            print(f"Error initializing query_history table: {e}")

    def save_query_history(self, email: str, query: str, score: int, improvement: str) -> bool:
        try:
            print(f"[DB] Saving history for email='{email}' score={score}")
            with self.get_connection() as conn:
                cur = conn.cursor()
                cur.execute(
                    "INSERT INTO query_history (user_email, original_query, score, improvement) VALUES (?, ?, ?, ?)",
                    (email, query, score, improvement)
                )
                conn.commit()
                print(f"[DB] History saved OK — rowid={cur.lastrowid}")
                return True
        except Exception as e:
            print(f"[DB ERROR] saving query history: {e}")
            return False

    def get_user_history(self, email: str):
        try:
            with self.get_connection() as conn:
                cur = conn.cursor()
                cur.execute(
                    "SELECT id, original_query, score, improvement, created_at FROM query_history WHERE user_email = ? ORDER BY created_at DESC",
                    (email,)
                )
                return [dict(r) for r in cur.fetchall()]
        except Exception:
            return []

    def get_analytics_stats(self):
        try:
            with self.get_connection() as conn:
                cur = conn.cursor()
                # Aggregate stats
                cur.execute("SELECT COUNT(*) FROM query_history")
                total_optimized = cur.fetchone()[0]

                cur.execute("SELECT AVG(score) FROM query_history")
                avg_score_raw = cur.fetchone()[0]
                avg_score = round(avg_score_raw) if avg_score_raw is not None else 0

                # Score improvement extraction (e.g. "3.5x faster" or "+45%")
                # Let's count some simple metrics or just get recent history for a trend chart
                cur.execute("SELECT score, created_at FROM query_history ORDER BY created_at ASC LIMIT 10")
                history_trend = [dict(r) for r in cur.fetchall()]

                return {
                    "total_optimized": total_optimized,
                    "avg_score": avg_score,
                    "history_trend": history_trend
                }
        except Exception as e:
            print(f"Error getting analytics stats: {e}")
            return {
                "total_optimized": 0,
                "avg_score": 0,
                "history_trend": []
            }
