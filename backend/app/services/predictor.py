import os
import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any, List

MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "saved_models", "best_churn_model.joblib")

def predict_single_customer(
    customer_data: Dict[str, Any],
    low_thresh: float = 30.0,
    high_thresh: float = 70.0
) -> Dict[str, Any]:
    """
    Predicts churn probability for a single customer using the trained best ML pipeline.
    Identifies top contributing risk factors and tailored retention actions.
    """
    # Fallback heuristic calculation if model file does not exist yet
    if not os.path.exists(MODEL_PATH):
        # Heuristic scoring
        tenure = float(customer_data.get("Tenure_Months", 12))
        contract = str(customer_data.get("Contract_Type", "Month-to-Month"))
        auto_renew = str(customer_data.get("Auto_Renewal", "Yes"))
        eng_score = float(customer_data.get("Engagement_Score", 50.0))
        days_inactive = float(customer_data.get("Days_Since_Last_Activity", 10))
        sat = float(customer_data.get("Customer_Satisfaction_Score", 4.0))
        failures = float(customer_data.get("Payment_Failures", 0))
        charges = float(customer_data.get("Monthly_Charges", 60.0))

        logit = -2.0
        if contract == "Month-to-Month": logit += 1.3
        elif contract == "Two-Year": logit -= 1.4
        if auto_renew == "No": logit += 0.85
        if eng_score < 35.0: logit += 1.4
        elif eng_score > 70.0: logit -= 1.4
        if days_inactive > 25: logit += 1.2
        if sat <= 2.5: logit += 1.5
        if failures >= 2: logit += 1.2
        if tenure < 4: logit += 0.6
        elif tenure > 24: logit -= 1.0

        prob = 1.0 / (1.0 + np.exp(-logit))
        churn_prob = round(float(prob * 100.0), 1)
        model_source = "Heuristic Baseline (Model pending training)"
    else:
        saved = joblib.load(MODEL_PATH)
        pipeline = saved["pipeline"]
        feature_cols = saved["feature_cols"]

        # Ensure all expected columns exist in dataframe
        row = {}
        for col in feature_cols:
            val = customer_data.get(col, None)
            if val is None:
                # Default sensible values
                if col in ["Age"]: val = 40
                elif col in ["Tenure_Months"]: val = 12
                elif col in ["Monthly_Charges"]: val = 60.0
                elif col in ["Total_Charges"]: val = 720.0
                elif col in ["Login_Frequency"]: val = 15
                elif col in ["Average_Session_Duration"]: val = 25.0
                elif col in ["Monthly_Usage_Hours"]: val = 20.0
                elif col in ["Features_Used"]: val = 5
                elif col in ["Days_Since_Last_Activity"]: val = 10
                elif col in ["Support_Tickets"]: val = 1
                elif col in ["Customer_Satisfaction_Score"]: val = 4.0
                elif col in ["Payment_Failures"]: val = 0
                elif col in ["Previous_Complaints"]: val = 0
                elif col in ["Engagement_Score"]: val = 55.0
                elif col in ["Subscription_Plan"]: val = "Standard"
                elif col in ["Payment_Method"]: val = "Credit Card"
                elif col in ["Contract_Type"]: val = "Month-to-Month"
                elif col in ["Auto_Renewal"]: val = "Yes"
                elif col in ["Gender"]: val = "Female"
                elif col in ["Location"]: val = "San Francisco, CA"
                else: val = 0
            row[col] = [val]

        df_input = pd.DataFrame(row)
        cat_cols = saved.get("cat_cols", [])
        num_cols = saved.get("num_cols", [])
        for c in cat_cols:
            if c in df_input.columns:
                df_input[c] = df_input[c].fillna("Unknown").astype(str)
        for c in num_cols:
            if c in df_input.columns:
                df_input[c] = pd.to_numeric(df_input[c], errors="coerce").fillna(0.0)

        prob = pipeline.predict_proba(df_input)[0, 1]
        churn_prob = round(float(prob * 100.0), 1)
        model_source = saved.get("best_model_name", "Trained ML Model")

    # Risk Category
    if churn_prob < low_thresh:
        risk_category = "Low Risk"
        risk_color = "#10B981"  # Emerald
    elif churn_prob < high_thresh:
        risk_category = "Medium Risk"
        risk_color = "#F59E0B"  # Amber
    else:
        risk_category = "High Risk"
        risk_color = "#F43F5E"  # Rose Red

    # Contributing Risk Factors Analysis
    risk_factors = []
    contract_val = str(customer_data.get("Contract_Type", ""))
    if contract_val == "Month-to-Month":
        risk_factors.append({"factor": "Month-to-Month Contract", "impact": "High Risk", "detail": "Absence of long-term commitment increases cancellation flexibility."})
    
    eng_val = float(customer_data.get("Engagement_Score", 50.0))
    if eng_val < 35.0:
        risk_factors.append({"factor": "Critical Low Engagement", "impact": "High Risk", "detail": f"Engagement score ({eng_val}/100) indicates user disengagement."})

    inactivity = float(customer_data.get("Days_Since_Last_Activity", 0))
    if inactivity > 21:
        risk_factors.append({"factor": "Extended Inactivity", "impact": "High Risk", "detail": f"No product activity in the last {int(inactivity)} days."})

    sat_val = float(customer_data.get("Customer_Satisfaction_Score", 4.0))
    if sat_val <= 2.5:
        risk_factors.append({"factor": "Low Customer Satisfaction", "impact": "High Risk", "detail": f"Satisfaction rating is {sat_val}/5.0, reflecting dissatisfaction."})

    failures = float(customer_data.get("Payment_Failures", 0))
    if failures >= 2:
        risk_factors.append({"factor": "Repeated Payment Failures", "impact": "High Risk", "detail": f"{int(failures)} billing attempts failed recently."})

    renew = str(customer_data.get("Auto_Renewal", "Yes"))
    if renew == "No":
        risk_factors.append({"factor": "Auto-Renewal Disabled", "impact": "Medium Risk", "detail": "Subscription requires manual action to renew."})

    tickets = float(customer_data.get("Support_Tickets", 0))
    if tickets >= 4:
        risk_factors.append({"factor": "High Support Ticket Volume", "impact": "Medium Risk", "detail": f"{int(tickets)} support tickets logged."})

    # Recommended Retention Actions
    recommendations = []
    if eng_val < 45.0 or inactivity > 15:
        recommendations.append({
            "action": "Trigger Personalized In-App Onboarding & Product Tour",
            "priority": "High",
            "expected_impact": "Boosts feature awareness and active session frequency."
        })
    if contract_val == "Month-to-Month" and churn_prob >= 50.0:
        recommendations.append({
            "action": "Offer Annual Upgrade with 20% Loyalty Discount",
            "priority": "High",
            "expected_impact": "Locks in 12-month retention and secures upfront revenue."
        })
    if failures >= 1:
        recommendations.append({
            "action": "Automated Smart Dunning & Backup Card Notification",
            "priority": "Critical",
            "expected_impact": "Prevents involuntary churn from expired payment methods."
        })
    if sat_val <= 3.0:
        recommendations.append({
            "action": "Schedule Direct Customer Success Strategy Review",
            "priority": "High",
            "expected_impact": "Directly resolves underlying technical or workflow blockers."
        })
    if not recommendations:
        recommendations.append({
            "action": "Maintain Quarterly Check-ins & New Feature Announcements",
            "priority": "Low",
            "expected_impact": "Strengthens product stickiness and brand loyalty."
        })

    return {
        "churn_probability": churn_prob,
        "retention_probability": round(100.0 - churn_prob, 1),
        "risk_category": risk_category,
        "risk_color": risk_color,
        "model_used": model_source,
        "thresholds": {"low": low_thresh, "high": high_thresh},
        "contributing_factors": risk_factors,
        "recommended_actions": recommendations,
        "disclaimer": "Predictions are probabilistic estimates based on historical patterns and statistical models; they do not represent absolute guarantees."
    }
