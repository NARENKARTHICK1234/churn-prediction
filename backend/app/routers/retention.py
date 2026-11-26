from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional

from backend.app.routers.datasets import get_dataset_df
from backend.app.services.retention_engine import generate_retention_recommendations, get_high_risk_customers_table
from backend.app.services.simulator import simulate_retention_campaign

router = APIRouter(prefix="/api", tags=["Retention"])

class SimulationRequest(BaseModel):
    dataset_id: Optional[str] = "sample-churniq-5000"
    target_count: Optional[int] = 500
    reach_percentage: Optional[float] = 85.0
    assumed_success_rate: Optional[float] = 35.0
    discount_percentage: Optional[float] = 15.0
    campaign_cost_per_user: Optional[float] = 12.0

@router.get("/datasets/{dataset_id}/recommendations")
def get_recommendations(dataset_id: str):
    df = get_dataset_df(dataset_id)
    return generate_retention_recommendations(df)

@router.get("/datasets/{dataset_id}/high-risk-customers")
def get_high_risk_customers(dataset_id: str, limit: int = Query(50, ge=5, le=200)):
    df = get_dataset_df(dataset_id)
    return get_high_risk_customers_table(df, limit=limit)

@router.post("/simulate-retention")
def simulate_retention(req: SimulationRequest):
    df = get_dataset_df(req.dataset_id or "sample-churniq-5000")
    return simulate_retention_campaign(
        df=df,
        target_count=req.target_count or 500,
        reach_percentage=req.reach_percentage or 85.0,
        assumed_success_rate=req.assumed_success_rate or 35.0,
        discount_percentage=req.discount_percentage or 15.0,
        campaign_cost_per_user=req.campaign_cost_per_user or 12.0
    )
