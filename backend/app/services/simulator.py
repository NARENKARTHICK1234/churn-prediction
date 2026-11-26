import pandas as pd
import numpy as np
from typing import Dict, Any

def simulate_retention_campaign(
    df: pd.DataFrame,
    target_count: int = 500,
    reach_percentage: float = 85.0,
    assumed_success_rate: float = 35.0,
    discount_percentage: float = 15.0,
    campaign_cost_per_user: float = 12.0
) -> Dict[str, Any]:
    """
    Simulates What-If retention campaign outcomes based on user assumptions.
    Clearly labels all results as hypothetical scenario estimates.
    """
    active_df = df[df["Churn_Status"] == "Active"].copy() if "Churn_Status" in df.columns else df.copy()
    
    # Average monthly charge of target audience
    avg_mrr = float(active_df["Monthly_Charges"].mean()) if "Monthly_Charges" in active_df.columns and len(active_df) > 0 else 65.0
    
    # Calculate reach
    actual_reached = int(target_count * (reach_percentage / 100.0))
    
    # Retained customers count
    estimated_retained = int(actual_reached * (assumed_success_rate / 100.0))
    
    # Revenue calculations (Annualized 12 months)
    # Revenue protected before discount
    gross_annual_revenue_saved = round(estimated_retained * (avg_mrr * 12), 2)
    
    # Discount cost applied to retained customers over the year
    discount_cost = round(gross_annual_revenue_saved * (discount_percentage / 100.0), 2)
    
    # Direct campaign operational cost (fixed marketing/outreach per reached user)
    direct_campaign_cost = round(actual_reached * campaign_cost_per_user, 2)
    
    # Total campaign investment
    total_campaign_cost = round(discount_cost + direct_campaign_cost, 2)
    
    # Net annual revenue impact (ROI)
    net_revenue_impact = round(gross_annual_revenue_saved - total_campaign_cost, 2)
    roi_percentage = round((net_revenue_impact / total_campaign_cost) * 100.0, 1) if total_campaign_cost > 0 else 0.0

    # Before vs After monthly churn rate estimate
    current_churn_rate = 0.0
    if "Churn_Status" in df.columns:
        current_churn_rate = round((df["Churn_Status"] == "Churned").mean() * 100.0, 2)

    estimated_reduced_churn_rate = max(0.0, round(current_churn_rate - ((estimated_retained / len(df)) * 100.0), 2))

    return {
        "inputs": {
            "target_count": target_count,
            "reach_percentage": reach_percentage,
            "assumed_success_rate": assumed_success_rate,
            "discount_percentage": discount_percentage,
            "campaign_cost_per_user": campaign_cost_per_user,
            "average_monthly_spend": round(avg_mrr, 2)
        },
        "outputs": {
            "customers_reached": actual_reached,
            "customers_retained": estimated_retained,
            "gross_annual_revenue_saved": gross_annual_revenue_saved,
            "discount_incentive_cost": discount_cost,
            "operational_outreach_cost": direct_campaign_cost,
            "total_campaign_investment": total_campaign_cost,
            "net_revenue_benefit": net_revenue_impact,
            "campaign_roi_percentage": roi_percentage,
            "baseline_churn_rate": current_churn_rate,
            "projected_churn_rate": estimated_reduced_churn_rate
        },
        "comparison_timeline": [
            {"month": "M1", "Baseline_Loss": round(target_count * avg_mrr * 0.35, 2), "With_Campaign": round(target_count * avg_mrr * 0.15, 2)},
            {"month": "M3", "Baseline_Loss": round(target_count * avg_mrr * 0.65, 2), "With_Campaign": round(target_count * avg_mrr * 0.28, 2)},
            {"month": "M6", "Baseline_Loss": round(target_count * avg_mrr * 1.10, 2), "With_Campaign": round(target_count * avg_mrr * 0.42, 2)},
            {"month": "M12", "Baseline_Loss": round(target_count * avg_mrr * 1.80, 2), "With_Campaign": round(target_count * avg_mrr * 0.60, 2)}
        ],
        "disclaimer": "All simulator results are hypothetical projections modeled strictly on user-defined assumptions. Actual marketing outcomes may vary."
    }
