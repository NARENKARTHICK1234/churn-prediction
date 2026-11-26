import pandas as pd
import numpy as np
from typing import Dict, Any, List

def generate_retention_recommendations(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Evaluates customer behavior across the active subscriber base and generates
    concrete, rule-based retention strategies with affected counts, priorities,
    and estimated revenue at risk.
    """
    if len(df) == 0:
        return {"error": "Empty dataset."}

    # Focus retention strategies on Active customers
    active_df = df[df["Churn_Status"] == "Active"].copy() if "Churn_Status" in df.columns else df.copy()
    total_active = len(active_df)
    
    strategies = []

    # 1. Low Engagement Strategy
    if "Engagement_Score" in active_df.columns:
        low_eng = active_df[active_df["Engagement_Score"] < 35.0]
        cnt = len(low_eng)
        rev = round(float(low_eng["Monthly_Charges"].sum()), 2) if "Monthly_Charges" in low_eng.columns else 0.0
        strategies.append({
            "id": "strat_low_eng",
            "category": "Engagement & Product Adoption",
            "risk_level": "High",
            "identified_issue": "Low Engagement Score (<35/100)",
            "root_cause": "Subscribers are underutilizing core platform capabilities and logging in infrequently.",
            "recommended_action": "Deploy personalized in-app onboarding walkthroughs, feature spotlight emails, and interactive tutorials.",
            "action_priority": "High",
            "affected_customers": cnt,
            "percentage_of_active": round((cnt / total_active) * 100.0, 1) if total_active > 0 else 0,
            "revenue_at_risk": rev,
            "status": "Ready for Execution"
        })

    # 2. Payment Failure / Billing Recovery (Involuntary Churn)
    if "Payment_Failures" in active_df.columns:
        pay_fail = active_df[active_df["Payment_Failures"] >= 1]
        cnt = len(pay_fail)
        rev = round(float(pay_fail["Monthly_Charges"].sum()), 2) if "Monthly_Charges" in pay_fail.columns else 0.0
        strategies.append({
            "id": "strat_payment_fail",
            "category": "Billing & Involuntary Churn",
            "risk_level": "Critical",
            "identified_issue": "Recent Payment & Processing Failures",
            "root_cause": "Expired credit cards, insufficient funds, or banking authentication timeouts.",
            "recommended_action": "Implement smart retry billing (dunning), SMS payment prompts, and fallback card request workflows.",
            "action_priority": "Critical",
            "affected_customers": cnt,
            "percentage_of_active": round((cnt / total_active) * 100.0, 1) if total_active > 0 else 0,
            "revenue_at_risk": rev,
            "status": "Immediate Action Required"
        })

    # 3. High Inactivity (Dormancy)
    if "Days_Since_Last_Activity" in active_df.columns:
        dormant = active_df[active_df["Days_Since_Last_Activity"] > 21]
        cnt = len(dormant)
        rev = round(float(dormant["Monthly_Charges"].sum()), 2) if "Monthly_Charges" in dormant.columns else 0.0
        strategies.append({
            "id": "strat_inactivity",
            "category": "Re-engagement Campaigns",
            "risk_level": "High",
            "identified_issue": "Prolonged Inactivity (>21 Days)",
            "root_cause": "Customer has stopped habitual usage and is at acute risk of subscription cancellation.",
            "recommended_action": "Send automated 'We miss you' re-engagement sequences featuring personalized account insights and new updates.",
            "action_priority": "High",
            "affected_customers": cnt,
            "percentage_of_active": round((cnt / total_active) * 100.0, 1) if total_active > 0 else 0,
            "revenue_at_risk": rev,
            "status": "Ready for Execution"
        })

    # 4. Low Customer Satisfaction / Support Friction
    if "Customer_Satisfaction_Score" in active_df.columns:
        unhappy = active_df[active_df["Customer_Satisfaction_Score"] <= 2.5]
        cnt = len(unhappy)
        rev = round(float(unhappy["Monthly_Charges"].sum()), 2) if "Monthly_Charges" in unhappy.columns else 0.0
        strategies.append({
            "id": "strat_satisfaction",
            "category": "Customer Success & Support",
            "risk_level": "High",
            "identified_issue": "Low Satisfaction Rating (CSAT <= 2.5)",
            "root_cause": "Product friction, unaddressed bugs, or poor resolution on support tickets.",
            "recommended_action": "Assign senior Customer Success Managers for 1-on-1 discovery calls and priority technical issue resolution.",
            "action_priority": "High",
            "affected_customers": cnt,
            "percentage_of_active": round((cnt / total_active) * 100.0, 1) if total_active > 0 else 0,
            "revenue_at_risk": rev,
            "status": "Ready for Execution"
        })

    # 5. Month-to-Month Contract Lock-in
    if "Contract_Type" in active_df.columns:
        m2m = active_df[(active_df["Contract_Type"] == "Month-to-Month") & (active_df["Tenure_Months"] >= 3)]
        cnt = len(m2m)
        rev = round(float(m2m["Monthly_Charges"].sum()), 2) if "Monthly_Charges" in m2m.columns else 0.0
        strategies.append({
            "id": "strat_contract_lockin",
            "category": "Contract & Plan Optimization",
            "risk_level": "Medium",
            "identified_issue": "High Month-to-Month Exposure",
            "root_cause": "Lack of annual commitment exposes account to spontaneous month-end cancellations.",
            "recommended_action": "Offer annual switch incentive: 2 months free (16.7% discount) with dedicated training support.",
            "action_priority": "Medium",
            "affected_customers": cnt,
            "percentage_of_active": round((cnt / total_active) * 100.0, 1) if total_active > 0 else 0,
            "revenue_at_risk": rev,
            "status": "Optimization Opportunity"
        })

    # 6. High Monthly Spend with Low Feature Adoption
    if "Monthly_Charges" in active_df.columns and "Features_Used" in active_df.columns:
        shelfware = active_df[(active_df["Monthly_Charges"] >= 90.0) & (active_df["Features_Used"] <= 3)]
        cnt = len(shelfware)
        rev = round(float(shelfware["Monthly_Charges"].sum()), 2) if "Monthly_Charges" in shelfware.columns else 0.0
        strategies.append({
            "id": "strat_shelfware",
            "category": "Value Realization & Right-Sizing",
            "risk_level": "High",
            "identified_issue": "High Tier with Minimal Feature Utilization ('Shelfware')",
            "root_cause": "Paying enterprise rates without extracting proportional platform ROI.",
            "recommended_action": "Conduct value realization audit; right-size plan or provide hands-on enablement on advanced features.",
            "action_priority": "High",
            "affected_customers": cnt,
            "percentage_of_active": round((cnt / total_active) * 100.0, 1) if total_active > 0 else 0,
            "revenue_at_risk": rev,
            "status": "Ready for Execution"
        })

    total_revenue_at_risk = round(sum(s["revenue_at_risk"] for s in strategies), 2)

    return {
        "active_customer_count": total_active,
        "total_revenue_at_risk": total_revenue_at_risk,
        "strategies": strategies,
        "disclaimer": "Retention recommendations are generated via deterministic behavioral business rules and heuristic risk signals. Retention improvements are estimates and cannot be guaranteed."
    }

def get_high_risk_customers_table(df: pd.DataFrame, limit: int = 100) -> List[Dict[str, Any]]:
    """
    Returns prioritized high-risk active customers with their risk factors and recommended interventions.
    """
    active_df = df[df["Churn_Status"] == "Active"].copy() if "Churn_Status" in df.columns else df.copy()
    
    # Priority score based on risk signals
    def compute_priority(row):
        score = 0
        if float(row.get("Engagement_Score", 50)) < 35: score += 35
        if float(row.get("Days_Since_Last_Activity", 0)) > 21: score += 25
        if float(row.get("Payment_Failures", 0)) >= 1: score += 20
        if float(row.get("Customer_Satisfaction_Score", 4)) <= 2.5: score += 20
        if str(row.get("Contract_Type", "")) == "Month-to-Month": score += 10
        return score

    active_df["Risk_Score"] = active_df.apply(compute_priority, axis=1)
    high_risk_sorted = active_df.sort_values(by=["Risk_Score", "Monthly_Charges"], ascending=[False, False]).head(limit)

    results = []
    for _, row in high_risk_sorted.iterrows():
        # Top intervention
        if float(row.get("Payment_Failures", 0)) >= 1:
            rec = "Automated Smart Dunning & Card Update"
        elif float(row.get("Days_Since_Last_Activity", 0)) > 21:
            rec = "Executive Re-engagement Sequence"
        elif float(row.get("Customer_Satisfaction_Score", 4)) <= 2.5:
            rec = "Priority CSM Discovery Session"
        else:
            rec = "Product Adoption Walkthrough & Tour"

        results.append({
            "customer_id": str(row.get("Customer_ID", "")),
            "customer_name": str(row.get("Customer_Name", "")),
            "plan": str(row.get("Subscription_Plan", "Standard")),
            "monthly_charges": float(row.get("Monthly_Charges", 0)),
            "tenure_months": int(row.get("Tenure_Months", 0)),
            "engagement_score": float(row.get("Engagement_Score", 0)),
            "days_inactive": int(row.get("Days_Since_Last_Activity", 0)),
            "satisfaction": float(row.get("Customer_Satisfaction_Score", 0)),
            "payment_failures": int(row.get("Payment_Failures", 0)),
            "risk_score": int(row["Risk_Score"]),
            "risk_tier": "Critical" if row["Risk_Score"] >= 70 else ("High" if row["Risk_Score"] >= 45 else "Medium"),
            "recommended_action": rec
        })

    return results
