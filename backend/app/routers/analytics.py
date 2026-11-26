import os
import pandas as pd
from fastapi import APIRouter, HTTPException

from backend.app.routers.datasets import get_dataset_df, DATA_DIR
from backend.app.services.churn_analyzer import analyze_churn
from backend.app.services.engagement_analyzer import analyze_engagement
from backend.app.services.segmentation import segment_customers
from backend.app.services.visualizer_data import build_all_visualizations

router = APIRouter(prefix="/api/datasets/{dataset_id}", tags=["Analytics"])

def get_history_df() -> pd.DataFrame:
    hist_path = os.path.join(DATA_DIR, "churniq_sample_history.csv")
    if os.path.exists(hist_path):
        return pd.read_csv(hist_path)
    return pd.DataFrame()

@router.get("/churn-analysis")
def get_churn_analysis(dataset_id: str):
    df = get_dataset_df(dataset_id)
    return analyze_churn(df)

@router.get("/engagement")
def get_engagement_analysis(dataset_id: str):
    df = get_dataset_df(dataset_id)
    return analyze_engagement(df)

@router.get("/segments")
def get_customer_segments(dataset_id: str):
    df = get_dataset_df(dataset_id)
    return segment_customers(df)

@router.get("/visualizations")
def get_visualizations(dataset_id: str):
    df = get_dataset_df(dataset_id)
    hist_df = get_history_df()
    return build_all_visualizations(df, hist_df)

@router.get("/revenue-analysis")
def get_revenue_analysis(dataset_id: str):
    df = get_dataset_df(dataset_id)
    if "Monthly_Charges" not in df.columns:
        return {"error": "Monthly_Charges column missing for revenue analysis."}

    total_mrr = float(df["Monthly_Charges"].sum())
    active_mrr = float(df[df["Churn_Status"] == "Active"]["Monthly_Charges"].sum()) if "Churn_Status" in df.columns else total_mrr
    lost_mrr = float(df[df["Churn_Status"] == "Churned"]["Monthly_Charges"].sum()) if "Churn_Status" in df.columns else 0.0

    plan_rev = []
    if "Subscription_Plan" in df.columns:
        grouped = df.groupby("Subscription_Plan")["Monthly_Charges"].agg(["count", "sum", "mean"]).reset_index()
        for _, r in grouped.iterrows():
            plan_rev.append({
                "plan": str(r["Subscription_Plan"]),
                "customer_count": int(r["count"]),
                "total_mrr": round(float(r["sum"]), 2),
                "arpu": round(float(r["mean"]), 2)
            })

    return {
        "total_mrr": round(total_mrr, 2),
        "active_mrr": round(active_mrr, 2),
        "lost_mrr": round(lost_mrr, 2),
        "revenue_by_plan": sorted(plan_rev, key=lambda x: x["total_mrr"], reverse=True)
    }
