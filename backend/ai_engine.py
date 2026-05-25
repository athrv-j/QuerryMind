import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()


class AIEngine:
    def __init__(self):
        self.client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
        self.model = "llama-3.3-70b-versatile"

    async def explain(self, query: str, issues: list, explain_plan: list, score: int,
                      optimized_query: str, index_suggestions: list) -> dict:
        issue_text = "\n".join(
            f"- [{i['severity'].upper()}] {i['title']}: {i['description']}" for i in issues
        ) or "No significant issues detected."

        plan_text = "\n".join(row.get("detail", "") for row in explain_plan) or "Plan unavailable."

        index_text = "\n".join(
            f"- {s['sql']} // {s['reason']}" for s in index_suggestions
        ) or "No index suggestions."

        system_prompt = """You are QueryMind AI — an expert database performance analyst. 
You analyze SQL queries and explain performance issues in simple, clear language.
Your tone is direct, helpful, and educational. You always respond with valid JSON only."""

        user_prompt = f"""Analyze this SQL query and provide optimization advice.

SQL QUERY:
{query}

DETECTED ISSUES (from rule engine):
{issue_text}

EXPLAIN QUERY PLAN:
{plan_text}

CURRENT OPTIMIZATION SCORE: {score}/100

INDEX SUGGESTIONS:
{index_text}

Respond ONLY with this JSON structure (no markdown, no extra text):
{{
  "headline": "One punchy sentence summarizing the main performance problem",
  "explanation": "2-3 sentences explaining WHY this query is slow in plain English, like explaining to a junior dev",
  "bottlenecks": ["specific bottleneck 1", "specific bottleneck 2"],
  "optimized_query": "The improved SQL query with comments",
  "index_recommendations": [
    {{"sql": "CREATE INDEX statement", "reason": "Why this specific index helps"}}
  ],
  "performance_prediction": "Concrete prediction: e.g., Expected 90-97% reduction in rows scanned after applying these fixes",
  "beginner_tip": "One simple tip any developer can immediately understand and apply"
}}"""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.3,
                max_tokens=1024,
            )
            raw = response.choices[0].message.content.strip()
            # Strip markdown code fences if present
            if raw.startswith("```"):
                raw = "\n".join(raw.split("\n")[1:])
            if raw.endswith("```"):
                raw = "\n".join(raw.split("\n")[:-1])
            return json.loads(raw)
        except json.JSONDecodeError:
            return self._fallback_response(issues, score)
        except Exception as e:
            return self._fallback_response(issues, score)

    def _fallback_response(self, issues: list, score: int) -> dict:
        headlines = {
            "FULL_TABLE_SCAN": "Full table scan detected — database is reading every row.",
            "NO_WHERE_CLAUSE": "Missing WHERE clause causes a complete table scan.",
            "LEADING_WILDCARD": "Leading wildcard disables index — full scan on every query.",
            "CARTESIAN_JOIN": "Cartesian product detected — row explosion risk.",
        }
        headline = "Multiple performance issues detected in this query."
        for issue in issues:
            if issue["code"] in headlines:
                headline = headlines[issue["code"]]
                break

        return {
            "headline": headline,
            "explanation": "This query has performance issues that will cause slow execution on large datasets. "
                           "The rule engine has detected specific problems listed below. "
                           "Apply the suggested indexes and query rewrites to improve performance.",
            "bottlenecks": [i["title"] for i in issues[:3]],
            "optimized_query": "-- Apply the index suggestions below, then rewrite the query to filter specifically.",
            "index_recommendations": [],
            "performance_prediction": f"Applying suggested fixes could improve execution time by 80-97% on large tables.",
            "beginner_tip": "Always add an index on columns you filter with WHERE or JOIN ON.",
        }
