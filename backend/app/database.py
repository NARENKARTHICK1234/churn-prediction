import sqlite3
import os
import json
from datetime import datetime
from typing import Dict, Any, List, Optional

DB_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "backend", "data")
os.makedirs(DB_DIR, exist_ok=True)
DB_PATH = os.path.join(DB_DIR, "churniq.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    # Datasets catalog
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS datasets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        filename TEXT NOT NULL,
        is_sample INTEGER DEFAULT 0,
        row_count INTEGER DEFAULT 0,
        col_count INTEGER DEFAULT 0,
        file_path TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        summary_json TEXT
    )
    """)

    # Activity Audit Logs
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        action TEXT NOT NULL,
        details TEXT,
        status TEXT DEFAULT 'SUCCESS'
    )
    """)

    # Prediction History Logs
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS predictions_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        customer_id TEXT,
        churn_prob REAL,
        risk_category TEXT,
        model_used TEXT,
        input_data TEXT
    )
    """)

    # Settings
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
    )
    """)

    conn.commit()
    conn.close()

def log_activity(action: str, details: str = "", status: str = "SUCCESS"):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO activity_logs (action, details, status) VALUES (?, ?, ?)",
            (action, details, status)
        )
        conn.commit()
        conn.close()
    except Exception:
        pass

def get_activity_history(limit: int = 50) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT ?", (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def log_prediction(customer_id: str, churn_prob: float, risk_category: str, model_used: str, input_data: Dict[str, Any]):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO predictions_log (customer_id, churn_prob, risk_category, model_used, input_data) VALUES (?, ?, ?, ?, ?)",
            (customer_id, churn_prob, risk_category, model_used, json.dumps(input_data))
        )
        conn.commit()
        conn.close()
    except Exception:
        pass

def get_prediction_history(limit: int = 50) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM predictions_log ORDER BY timestamp DESC LIMIT ?", (limit,))
    rows = cursor.fetchall()
    conn.close()
    results = []
    for r in rows:
        d = dict(r)
        if d.get("input_data"):
            try:
                d["input_data"] = json.loads(d["input_data"])
            except Exception:
                pass
        results.append(d)
    return results

# Initialize DB on load
init_db()
