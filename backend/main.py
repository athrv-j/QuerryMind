from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from dotenv import load_dotenv
import hashlib
import secrets
import time

from analyzer import SQLAnalyzer
from db_connector import DBConnector
from ai_engine import AIEngine

load_dotenv()

app = FastAPI(title="QueryMind AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db = DBConnector()
ai = AIEngine()


class QueryRequest(BaseModel):
    query: str
    user_email: str = None


class UserAuthRequest(BaseModel):
    email: str
    password: str


class UserLoginRequest(BaseModel):
    email: str
    password: str


def hash_password(password: str) -> str:
    # simple sha256 for demo purposes, could use bcrypt in prod
    return hashlib.sha256(password.encode()).hexdigest()


@app.get("/api/health")
def health():
    stats = db.get_table_stats()
    return {"status": "ok", "db_stats": stats}


@app.get("/api/sample-queries")
def sample_queries():
    return {
        "queries": [
            {
                "id": 1,
                "name": "🐌 Full Table Scan",
                "tag": "critical",
                "description": "No index on filtered column",
                "sql": "SELECT * FROM orders WHERE customer_id = 100;",
            },
            {
                "id": 2,
                "name": "💀 SELECT * Horror",
                "tag": "warning",
                "description": "Fetching all columns + unordered sort",
                "sql": "SELECT * FROM users WHERE status = 'active' ORDER BY created_at;",
            },
            {
                "id": 3,
                "name": "🔥 No WHERE Clause",
                "tag": "critical",
                "description": "Scans every row in the table",
                "sql": "SELECT * FROM transactions;",
            },
            {
                "id": 4,
                "name": "⚡ Leading Wildcard",
                "tag": "critical",
                "description": "LIKE '%value' disables indexes",
                "sql": "SELECT id, name FROM products WHERE name LIKE '%phone%';",
            },
            {
                "id": 5,
                "name": "✅ Well-Optimized Query",
                "tag": "good",
                "description": "Specific columns, indexed filter, limited",
                "sql": "SELECT id, name, email FROM users WHERE id = 42 LIMIT 1;",
            },
        ]
    }


@app.post("/api/signup")
def signup(req: UserAuthRequest):
    pwd_hash = hash_password(req.password)
    success = db.create_app_user(req.email, pwd_hash)
    if not success:
        raise HTTPException(status_code=400, detail="User already exists or error occurred")
    return {"success": True, "message": "User created successfully"}


@app.post("/api/login")
def login(req: UserLoginRequest):
    user = db.get_app_user(req.email)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    pwd_hash = hash_password(req.password)
    if user["password_hash"] != pwd_hash:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Generate simple mock token for hackathon context
    token = f"{user['id']}_{secrets.token_hex(16)}_{int(time.time())}"
    return {"success": True, "token": token, "email": user["email"]}


@app.post("/api/analyze")
async def analyze_query(req: QueryRequest):
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    try:
        analyzer = SQLAnalyzer(req.query, db)
        issues = analyzer.analyze()
        score = analyzer.compute_score(issues)
        explain_plan = db.get_explain_plan(req.query)
        optimized_query = analyzer.generate_optimized_query()
        index_suggestions = analyzer.get_index_suggestions()
        score_breakdown = analyzer.get_score_breakdown(issues)
        before_after = analyzer.compute_before_after(issues)

        ai_response = await ai.explain(
            query=req.query,
            issues=issues,
            explain_plan=explain_plan,
            score=score,
            optimized_query=optimized_query,
            index_suggestions=index_suggestions,
        )

        improvement = before_after.get("improvement", "N/A") if isinstance(before_after, dict) else "N/A"
        print(f"[ANALYZE] user_email='{req.user_email}' score={score} improvement={improvement}")
        if req.user_email:
            saved = db.save_query_history(req.user_email, req.query, score, improvement)
            print(f"[ANALYZE] History save result: {saved}")

        return {
            "success": True,
            "score": score,
            "issues": issues,
            "explain_plan": explain_plan,
            "optimized_query": ai_response.get("optimized_query", optimized_query),
            "index_suggestions": ai_response.get("index_recommendations", index_suggestions),
            "ai_explanation": ai_response,
            "before_after": before_after,
            "score_breakdown": score_breakdown,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/history/{email}")
def get_history(email: str):
    history = db.get_user_history(email)
    return {"success": True, "history": history}


@app.get("/api/analytics")
def get_analytics():
    stats = db.get_analytics_stats()
    return {"success": True, "stats": stats}
