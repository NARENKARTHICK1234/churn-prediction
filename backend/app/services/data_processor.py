import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional

REQUIRED_CHURN_COLUMNS = [
    "Customer_ID", "Subscription_Plan", "Tenure_Months",
    "Monthly_Charges", "Contract_Type", "Churn_Status"
]

RECOMMENDED_COLUMNS = [
    "Customer_Name", "Age", "Gender", "Location", "Total_Charges",
    "Payment_Method", "Auto_Renewal", "Login_Frequency",
    "Average_Session_Duration", "Monthly_Usage_Hours", "Features_Used",
    "Days_Since_Last_Activity", "Support_Tickets", "Customer_Satisfaction_Score",
    "Payment_Failures", "Previous_Complaints", "Engagement_Score"
]

def validate_dataset(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Validates the dataset structure, missing values, duplicates, and checks required columns.
    """
    errors = []
    warnings = []
    
    missing_required = [col for col in REQUIRED_CHURN_COLUMNS if col not in df.columns]
    if missing_required:
        errors.append(f"Missing required columns for churn analysis: {', '.join(missing_required)}")

    missing_recommended = [col for col in RECOMMENDED_COLUMNS if col not in df.columns]
    if missing_recommended:
        warnings.append(f"Recommended columns missing (fallback heuristics will be used): {', '.join(missing_recommended)}")

    # Check for empty dataframe
    if len(df) == 0:
        errors.append("The uploaded dataset contains zero rows.")
        return {
            "is_valid": False,
            "errors": errors,
            "warnings": warnings,
            "row_count": 0,
            "col_count": len(df.columns),
            "columns": list(df.columns)
        }

    # Duplicate check
    duplicate_count = 0
    if "Customer_ID" in df.columns:
        duplicate_count = int(df["Customer_ID"].duplicated().sum())
    else:
        duplicate_count = int(df.duplicated().sum())

    if duplicate_count > 0:
        warnings.append(f"Found {duplicate_count} duplicate customer records.")

    # Missing value check
    null_counts = df.isnull().sum().to_dict()
    total_nulls = sum(null_counts.values())

    # Churn class distribution check
    churn_distribution = {}
    if "Churn_Status" in df.columns:
        counts = df["Churn_Status"].astype(str).str.strip().str.capitalize().value_counts().to_dict()
        churn_distribution = {k: int(v) for k, v in counts.items()}
        if len(churn_distribution) < 2:
            warnings.append("Dataset contains only one churn class. Model training requires both Churned and Active customers.")

    return {
        "is_valid": len(errors) == 0,
        "errors": errors,
        "warnings": warnings,
        "row_count": len(df),
        "col_count": len(df.columns),
        "columns": list(df.columns),
        "column_types": {col: str(df[col].dtype) for col in df.columns},
        "duplicate_count": duplicate_count,
        "total_nulls": total_nulls,
        "null_counts": {k: int(v) for k, v in null_counts.items() if v > 0},
        "churn_distribution": churn_distribution
    }

def clean_and_preprocess_dataset(df_raw: pd.DataFrame) -> pd.DataFrame:
    """
    Preserves original dataset and performs preprocessing on a separate copy.
    """
    df = df_raw.copy()

    # Standardize column names (strip spaces, convert common variations)
    rename_map = {}
    for col in df.columns:
        clean_name = col.strip()
        if clean_name.lower() in ["customerid", "cust_id", "id", "customer_id"]:
            rename_map[col] = "Customer_ID"
        elif clean_name.lower() in ["churn", "churnstatus", "churn_status", "status"]:
            rename_map[col] = "Churn_Status"
        elif clean_name.lower() in ["tenure", "tenuremonths", "tenure_months"]:
            rename_map[col] = "Tenure_Months"
        elif clean_name.lower() in ["monthlycharges", "monthly_charges", "monthly_fee"]:
            rename_map[col] = "Monthly_Charges"
        elif clean_name.lower() in ["subscriptionplan", "subscription_plan", "plan"]:
            rename_map[col] = "Subscription_Plan"
        elif clean_name.lower() in ["contracttype", "contract_type", "contract"]:
            rename_map[col] = "Contract_Type"
        elif clean_name.lower() in ["engagementscore", "engagement_score", "engagement"]:
            rename_map[col] = "Engagement_Score"

    if rename_map:
        df.rename(columns=rename_map, inplace=True)

    # Clean Churn_Status
    if "Churn_Status" in df.columns:
        df["Churn_Status"] = df["Churn_Status"].astype(str).str.strip()
        # Map 1/0 or yes/no to Churned/Active
        df["Churn_Status"] = df["Churn_Status"].replace({
            "1": "Churned", "1.0": "Churned", "True": "Churned", "true": "Churned",
            "Yes": "Churned", "yes": "Churned", "churned": "Churned", "Churned": "Churned",
            "0": "Active", "0.0": "Active", "False": "Active", "false": "Active",
            "No": "Active", "no": "Active", "active": "Active", "Active": "Active", "Retained": "Active"
        })

    # Numeric conversions and filling
    num_cols = [
        "Age", "Tenure_Months", "Monthly_Charges", "Total_Charges",
        "Login_Frequency", "Average_Session_Duration", "Monthly_Usage_Hours",
        "Features_Used", "Days_Since_Last_Activity", "Support_Tickets",
        "Customer_Satisfaction_Score", "Payment_Failures", "Previous_Complaints",
        "Engagement_Score"
    ]
    for col in num_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
            df[col] = df[col].fillna(df[col].median() if not df[col].dropna().empty else 0)

    # Compute Engagement_Score if missing
    if "Engagement_Score" not in df.columns or df["Engagement_Score"].isnull().all():
        login = df["Login_Frequency"] if "Login_Frequency" in df.columns else 12
        session = df["Average_Session_Duration"] if "Average_Session_Duration" in df.columns else 25
        hours = df["Monthly_Usage_Hours"] if "Monthly_Usage_Hours" in df.columns else 15
        features = df["Features_Used"] if "Features_Used" in df.columns else 4
        inactivity = df["Days_Since_Last_Activity"] if "Days_Since_Last_Activity" in df.columns else 14

        df["Engagement_Score"] = (
            0.25 * np.clip((login / 25.0) * 100, 0, 100) +
            0.20 * np.clip((session / 45.0) * 100, 0, 100) +
            0.25 * np.clip((hours / 40.0) * 100, 0, 100) +
            0.15 * np.clip((features / 10.0) * 100, 0, 100) +
            0.15 * np.clip(100 - (inactivity / 45.0) * 100, 0, 100)
        ).round(1)

    return df

def calculate_executive_kpis(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Computes all executive KPI metrics dynamically from the dataset.
    Displays N/A if required data is missing.
    """
    if len(df) == 0:
        return {k: "N/A" for k in [
            "total_customers", "active_customers", "churned_customers",
            "churn_rate", "retention_rate", "high_risk_customers",
            "average_engagement_score", "monthly_recurring_revenue",
            "revenue_lost_churn", "revenue_at_risk",
            "average_tenure_months", "average_satisfaction_score"
        ]}

    total_customers = len(df)
    
    # Active vs Churned
    if "Churn_Status" in df.columns:
        churned = int((df["Churn_Status"] == "Churned").sum())
        active = int((df["Churn_Status"] == "Active").sum())
        churn_rate = round((churned / total_customers) * 100.0, 2)
        retention_rate = round(100.0 - churn_rate, 2)
    else:
        churned = "N/A"
        active = "N/A"
        churn_rate = "N/A"
        retention_rate = "N/A"

    # Monthly Recurring Revenue (MRR)
    if "Monthly_Charges" in df.columns:
        if "Churn_Status" in df.columns:
            active_df = df[df["Churn_Status"] == "Active"]
            churned_df = df[df["Churn_Status"] == "Churned"]
            mrr = round(float(active_df["Monthly_Charges"].sum()), 2)
            revenue_lost_churn = round(float(churned_df["Monthly_Charges"].sum()), 2)
        else:
            mrr = round(float(df["Monthly_Charges"].sum()), 2)
            revenue_lost_churn = "N/A"
    else:
        mrr = "N/A"
        revenue_lost_churn = "N/A"

    # High-Risk Customers & Revenue at Risk
    # Heuristic for at-risk if no ML model run yet:
    # Active customers with Engagement_Score < 35 OR Days_Since_Last_Activity > 25 OR Payment_Failures >= 2
    if "Churn_Status" in df.columns and "Engagement_Score" in df.columns:
        active_df = df[df["Churn_Status"] == "Active"]
        condition = (active_df["Engagement_Score"] < 35)
        if "Days_Since_Last_Activity" in active_df.columns:
            condition = condition | (active_df["Days_Since_Last_Activity"] > 25)
        if "Payment_Failures" in active_df.columns:
            condition = condition | (active_df["Payment_Failures"] >= 2)
        
        high_risk_df = active_df[condition]
        high_risk_customers = len(high_risk_df)
        revenue_at_risk = round(float(high_risk_df["Monthly_Charges"].sum()), 2) if "Monthly_Charges" in high_risk_df.columns else "N/A"
    else:
        high_risk_customers = "N/A"
        revenue_at_risk = "N/A"

    # Averages
    avg_engagement = round(float(df["Engagement_Score"].mean()), 1) if "Engagement_Score" in df.columns else "N/A"
    avg_tenure = round(float(df["Tenure_Months"].mean()), 1) if "Tenure_Months" in df.columns else "N/A"
    avg_satisfaction = round(float(df["Customer_Satisfaction_Score"].mean()), 2) if "Customer_Satisfaction_Score" in df.columns else "N/A"

    return {
        "total_customers": total_customers,
        "active_customers": active,
        "churned_customers": churned,
        "churn_rate": churn_rate,
        "retention_rate": retention_rate,
        "high_risk_customers": high_risk_customers,
        "average_engagement_score": avg_engagement,
        "monthly_recurring_revenue": mrr,
        "revenue_lost_churn": revenue_lost_churn,
        "revenue_at_risk": revenue_at_risk,
        "average_tenure_months": avg_tenure,
        "average_satisfaction_score": avg_satisfaction
    }
