import pandas as pd
import numpy as np
from typing import Dict, Any, List

ENGAGEMENT_FORMULA_DOC = {
    "formula_name": "Multi-Metric SaaS Engagement Index (MSEI)",
    "scale": "0 to 100",
    "description": "Transparent weighted combination of 5 normalized behavioral indicators with documented weights.",
    "weights": [
        {"metric": "Login Frequency (logins/month)", "weight": 0.25, "normalization": "min(100, (freq / 25) * 100)"},
        {"metric": "Average Session Duration (mins)", "weight": 0.20, "normalization": "min(100, (duration / 45) * 100)"},
        {"metric": "Monthly Usage Hours", "weight": 0.25, "normalization": "min(100, (hours / 40) * 100)"},
        {"metric": "Features Used (feature breadth)", "weight": 0.15, "normalization": "min(100, (features / 10) * 100)"},
        {"metric": "Recency (Inactivity penalty)", "weight": 0.15, "normalization": "max(0, 100 - (days_inactive / 45) * 100)"}
    ],
    "tiers": [
        {"tier": "Highly Engaged", "range": "75 - 100", "description": "Power users with frequent logins, high duration, and broad feature adoption."},
        {"tier": "Moderately Engaged", "range": "50 - 74.9", "description": "Regular steady users with consistent usage patterns."},
        {"tier": "Low Engagement", "range": "25 - 49.9", "description": "Occasional users showing early signs of inactivity or disengagement."},
        {"tier": "Inactive Customers", "range": "0 - 24.9", "description": "Dormant users with prolonged inactivity, high immediate risk."}
    ]
}

def analyze_engagement(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Computes engagement scores, tier classifications, churn rates across tiers,
    radar chart profiles for active vs churned, and scatter plot points.
    """
    if len(df) == 0:
        return {"error": "Empty dataset."}

    df_eng = df.copy()
    
    # Ensure Engagement_Score exists
    if "Engagement_Score" not in df_eng.columns:
        login = df_eng["Login_Frequency"] if "Login_Frequency" in df_eng.columns else 12
        session = df_eng["Average_Session_Duration"] if "Average_Session_Duration" in df_eng.columns else 25
        hours = df_eng["Monthly_Usage_Hours"] if "Monthly_Usage_Hours" in df_eng.columns else 15
        features = df_eng["Features_Used"] if "Features_Used" in df_eng.columns else 4
        inactivity = df_eng["Days_Since_Last_Activity"] if "Days_Since_Last_Activity" in df_eng.columns else 14

        df_eng["Engagement_Score"] = (
            0.25 * np.clip((login / 25.0) * 100, 0, 100) +
            0.20 * np.clip((session / 45.0) * 100, 0, 100) +
            0.25 * np.clip((hours / 40.0) * 100, 0, 100) +
            0.15 * np.clip((features / 10.0) * 100, 0, 100) +
            0.15 * np.clip(100 - (inactivity / 45.0) * 100, 0, 100)
        ).round(1)

    # Classify into 4 tiers
    def classify_tier(score):
        if score >= 75.0:
            return "Highly Engaged"
        elif score >= 50.0:
            return "Moderately Engaged"
        elif score >= 25.0:
            return "Low Engagement"
        else:
            return "Inactive Customers"

    df_eng["Engagement_Tier"] = df_eng["Engagement_Score"].apply(classify_tier)

    # Tiers summary
    tiers_order = ["Highly Engaged", "Moderately Engaged", "Low Engagement", "Inactive Customers"]
    tiers_summary = []
    total = len(df_eng)

    for tier in tiers_order:
        sub = df_eng[df_eng["Engagement_Tier"] == tier]
        count = len(sub)
        pct = round((count / total) * 100.0, 1) if total > 0 else 0
        
        churn_rate = 0.0
        if "Churn_Status" in sub.columns and count > 0:
            churn_count = (sub["Churn_Status"] == "Churned").sum()
            churn_rate = round((churn_count / count) * 100.0, 1)

        avg_mrr = round(float(sub["Monthly_Charges"].mean()), 2) if "Monthly_Charges" in sub.columns and count > 0 else 0.0

        tiers_summary.append({
            "tier": tier,
            "count": count,
            "percentage": pct,
            "churn_rate": churn_rate,
            "average_mrr": avg_mrr,
            "color": "#10B981" if tier == "Highly Engaged" else ("#06B6D4" if tier == "Moderately Engaged" else ("#F59E0B" if tier == "Low Engagement" else "#F43F5E"))
        })

    # Radar chart comparison (Active vs Churned averages)
    radar_metrics = [
        ("Login Frequency", "Login_Frequency", 25.0),
        ("Session Duration", "Average_Session_Duration", 45.0),
        ("Monthly Hours", "Monthly_Usage_Hours", 40.0),
        ("Features Used", "Features_Used", 10.0),
        ("Satisfaction", "Customer_Satisfaction_Score", 5.0),
        ("Engagement Score", "Engagement_Score", 100.0)
    ]
    
    radar_data = []
    for label, col, max_val in radar_metrics:
        if col in df_eng.columns:
            active_val = df_eng[df_eng["Churn_Status"] == "Active"][col].mean() if "Churn_Status" in df_eng.columns else df_eng[col].mean()
            churn_val = df_eng[df_eng["Churn_Status"] == "Churned"][col].mean() if "Churn_Status" in df_eng.columns else 0.0

            radar_data.append({
                "subject": label,
                "Active": round(float(active_val), 1) if not np.isnan(active_val) else 0.0,
                "Churned": round(float(churn_val), 1) if not np.isnan(churn_val) else 0.0,
                "max_value": max_val
            })

    # Scatter plot sample (Engagement Score vs Days Inactive or Monthly Charges)
    scatter_sample = []
    sample_df = df_eng.sample(min(250, len(df_eng)), random_state=42)
    for _, row in sample_df.iterrows():
        scatter_sample.append({
            "id": str(row.get("Customer_ID", "")),
            "name": str(row.get("Customer_Name", "")),
            "engagement_score": float(row.get("Engagement_Score", 0)),
            "days_inactive": int(row.get("Days_Since_Last_Activity", 0)),
            "monthly_charges": float(row.get("Monthly_Charges", 0)),
            "tenure": int(row.get("Tenure_Months", 0)),
            "churn_status": str(row.get("Churn_Status", "Active")),
            "plan": str(row.get("Subscription_Plan", "Standard"))
        })

    return {
        "formula_documentation": ENGAGEMENT_FORMULA_DOC,
        "tiers_summary": tiers_summary,
        "radar_comparison": radar_data,
        "scatter_sample": scatter_sample
    }
