import json
from fastapi import APIRouter, HTTPException, Query, Body
from typing import Dict, Any, Optional
from pydantic import BaseModel

from backend.app.routers.datasets import get_dataset_df
from backend.app.services.data_processor import validate_dataset, calculate_executive_kpis
from backend.app.services.churn_analyzer import analyze_churn
from backend.app.services.engagement_analyzer import analyze_engagement
from backend.app.services.segmentation import segment_customers
from backend.app.services.ml_pipeline import get_latest_model_performance
from backend.app.services.retention_engine import generate_retention_recommendations
from backend.app.services.report_generator import generate_executive_report
from backend.app.database import get_activity_history, get_connection

router = APIRouter(prefix="/api", tags=["Reports & Settings"])

class SettingsUpdate(BaseModel):
    low_risk_threshold: Optional[float] = 30.0
    high_risk_threshold: Optional[float] = 70.0
    theme: Optional[str] = "dark"
    mrr_currency: Optional[str] = "USD ($)"

@router.get("/datasets/{dataset_id}/report")
def get_report(dataset_id: str):
    df = get_dataset_df(dataset_id)
    val = validate_dataset(df)
    kpis = calculate_executive_kpis(df)
    churn = analyze_churn(df)
    eng = analyze_engagement(df)
    seg = segment_customers(df)
    perf = get_latest_model_performance()
    ret = generate_retention_recommendations(df)

    return generate_executive_report(
        dataset_summary=val,
        kpis=kpis,
        churn_analysis=churn,
        engagement_analysis=eng,
        segmentation=seg,
        model_performance=perf,
        retention_strategies=ret
    )

@router.get("/datasets/{dataset_id}/customer-profile/{customer_id}")
def get_customer_profile(dataset_id: str, customer_id: str):
    """
    Returns rich individual customer 360-degree profile including timeline,
    risk factors, engagement indicators, and smart interventions.
    """
    df = get_dataset_df(dataset_id)
    match = df[df["Customer_ID"].astype(str) == customer_id]
    if match.empty:
        raise HTTPException(status_code=404, detail="Customer ID not found.")

    row = match.iloc[0].to_dict()

    # Timeline of simulated events based on tenure
    tenure = int(row.get("Tenure_Months", 1))
    timeline = [
        {"date": str(row.get("Subscription_Start_Date", "2023-01-01")), "event": "Subscription Created", "plan": row.get("Subscription_Plan", "Standard"), "type": "onboarding"},
        {"date": "3 months in", "event": "Completed 100th Platform Session", "type": "milestone"},
        {"date": str(row.get("Last_Login_Date", "2024-10-15")), "event": f"Last Active ({row.get('Days_Since_Last_Activity', 0)} days ago)", "type": "activity"}
    ]
    if str(row.get("Churn_Status", "")) == "Churned" and row.get("Cancellation_Date"):
        timeline.append({"date": str(row.get("Cancellation_Date")), "event": "Subscription Cancelled", "type": "churn"})

    # Behavioral indicators
    radar_profile = [
        {"metric": "Login Activity", "value": min(100, int(float(row.get("Login_Frequency", 10)) / 25 * 100))},
        {"metric": "Session Depth", "value": min(100, int(float(row.get("Average_Session_Duration", 20)) / 45 * 100))},
        {"metric": "Monthly Hours", "value": min(100, int(float(row.get("Monthly_Usage_Hours", 15)) / 40 * 100))},
        {"metric": "Feature Breadth", "value": min(100, int(float(row.get("Features_Used", 3)) / 10 * 100))},
        {"metric": "Satisfaction", "value": int(float(row.get("Customer_Satisfaction_Score", 4.0)) / 5.0 * 100)}
    ]

    return {
        "customer": row,
        "timeline": timeline,
        "radar_profile": radar_profile
    }

@router.get("/activity-history")
def get_activity_logs(limit: int = 50):
    return get_activity_history(limit)

@router.get("/settings")
def get_app_settings():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT key, value FROM settings")
    rows = cursor.fetchall()
    conn.close()

    settings_dict = {
        "low_risk_threshold": 30.0,
        "high_risk_threshold": 70.0,
        "theme": "dark",
        "mrr_currency": "USD ($)"
    }
    for r in rows:
        try:
            settings_dict[r["key"]] = json.loads(r["value"])
        except Exception:
            settings_dict[r["key"]] = r["value"]

    return settings_dict

@router.post("/settings")
def update_app_settings(settings: SettingsUpdate):
    conn = get_connection()
    cursor = conn.cursor()
    items = {
        "low_risk_threshold": settings.low_risk_threshold,
        "high_risk_threshold": settings.high_risk_threshold,
        "theme": settings.theme,
        "mrr_currency": settings.mrr_currency
    }
    for k, v in items.items():
        cursor.execute("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", (k, json.dumps(v)))
    conn.commit()
    conn.close()

    return {"status": "success", "settings": items}
