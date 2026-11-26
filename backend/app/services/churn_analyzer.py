import pandas as pd
import numpy as np
from typing import Dict, Any, List

def analyze_churn(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Performs comprehensive churn analysis across plans, contracts, tenure, charges,
    demographics, and identifies top churn-associated factors with sample sizes.
    Distinguishes statistical association from causal relationships.
    """
    if "Churn_Status" not in df.columns or len(df) == 0:
        return {"error": "Churn_Status column is required for churn analysis."}

    df_clean = df.copy()
    is_churned = (df_clean["Churn_Status"] == "Churned").astype(int)
    df_clean["is_churned_num"] = is_churned

    def get_segment_churn(col_name: str) -> List[Dict[str, Any]]:
        if col_name not in df_clean.columns:
            return []
        grouped = df_clean.groupby(col_name)["is_churned_num"].agg(["count", "sum"]).reset_index()
        grouped["churn_rate"] = ((grouped["sum"] / grouped["count"]) * 100.0).round(2)
        grouped["retention_rate"] = (100.0 - grouped["churn_rate"]).round(2)
        results = []
        for _, row in grouped.iterrows():
            results.append({
                "category": str(row[col_name]),
                "sample_size": int(row["count"]),
                "churned_count": int(row["sum"]),
                "churn_rate": float(row["churn_rate"]),
                "retention_rate": float(row["retention_rate"])
            })
        return sorted(results, key=lambda x: x["churn_rate"], reverse=True)

    # 1. Churn by Plan
    plan_churn = get_segment_churn("Subscription_Plan")

    # 2. Churn by Contract Type
    contract_churn = get_segment_churn("Contract_Type")

    # 3. Churn by Payment Method
    payment_churn = get_segment_churn("Payment_Method")

    # 4. Churn by Auto Renewal
    renewal_churn = get_segment_churn("Auto_Renewal")

    # 5. Churn by Tenure Buckets
    tenure_churn = []
    if "Tenure_Months" in df_clean.columns:
        bins = [-1, 6, 12, 24, 100]
        labels = ["0-6 Months", "7-12 Months", "13-24 Months", "25+ Months"]
        df_clean["tenure_bucket"] = pd.cut(df_clean["Tenure_Months"], bins=bins, labels=labels)
        tenure_churn = get_segment_churn("tenure_bucket")

    # 6. Churn by Monthly Charges Buckets
    charges_churn = []
    if "Monthly_Charges" in df_clean.columns:
        bins = [0, 40, 75, 120, 1000]
        labels = ["<$40", "$40-$75", "$75-$120", "$120+"]
        df_clean["charge_bucket"] = pd.cut(df_clean["Monthly_Charges"], bins=bins, labels=labels)
        charges_churn = get_segment_churn("charge_bucket")

    # 7. Churn by Location
    location_churn = get_segment_churn("Location")[:8]

    # 8. Churn by Gender
    gender_churn = get_segment_churn("Gender")

    # 9. Top Churn-Associated Factors (Statistical correlation)
    # Note: Clearly labeled as statistical association, NOT proven causal relationship.
    num_cols = [
        "Tenure_Months", "Monthly_Charges", "Total_Charges",
        "Login_Frequency", "Average_Session_Duration", "Monthly_Usage_Hours",
        "Features_Used", "Days_Since_Last_Activity", "Support_Tickets",
        "Customer_Satisfaction_Score", "Payment_Failures", "Previous_Complaints",
        "Engagement_Score"
    ]
    correlations = []
    for col in num_cols:
        if col in df_clean.columns:
            corr = df_clean[col].corr(df_clean["is_churned_num"])
            if not np.isnan(corr):
                correlations.append({
                    "factor": col.replace("_", " "),
                    "raw_column": col,
                    "correlation": round(float(corr), 3),
                    "impact_direction": "Increases Churn" if corr > 0 else "Decreases Churn",
                    "strength": "Strong" if abs(corr) >= 0.35 else ("Moderate" if abs(corr) >= 0.15 else "Weak"),
                    "association_type": "Statistical Correlation (Not Proven Causality)"
                })
    correlations = sorted(correlations, key=lambda x: abs(x["correlation"]), reverse=True)

    # 10. Boxplot / distribution data of Monthly Charges by Churn Status
    box_data = {}
    if "Monthly_Charges" in df_clean.columns:
        for status in ["Active", "Churned"]:
            sub = df_clean[df_clean["Churn_Status"] == status]["Monthly_Charges"].dropna()
            if len(sub) > 0:
                box_data[status] = {
                    "min": round(float(sub.min()), 2),
                    "q1": round(float(sub.quantile(0.25)), 2),
                    "median": round(float(sub.median()), 2),
                    "q3": round(float(sub.quantile(0.75)), 2),
                    "max": round(float(sub.max()), 2),
                    "mean": round(float(sub.mean()), 2)
                }

    return {
        "churn_by_plan": plan_churn,
        "churn_by_contract": contract_churn,
        "churn_by_payment_method": payment_churn,
        "churn_by_auto_renewal": renewal_churn,
        "churn_by_tenure": tenure_churn,
        "churn_by_charges": charges_churn,
        "churn_by_location": location_churn,
        "churn_by_gender": gender_churn,
        "top_churn_factors": correlations,
        "monthly_charges_distribution": box_data,
        "disclaimer": "All identified factors represent observed statistical associations and correlations within the dataset. They do not constitute verified or proven causal relationships."
    }
