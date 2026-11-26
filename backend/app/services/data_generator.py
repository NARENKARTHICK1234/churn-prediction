import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import random

def generate_sample_dataset(n_samples: int = 5000, seed: int = 42) -> pd.DataFrame:
    """
    Generates a realistic, reproducible synthetic dataset of customer records
    for subscription-based SaaS churn analysis.
    Labeled as synthetic demonstration data with fixed random seed.
    """
    np.random.seed(seed)
    random.seed(seed)

    first_names = [
        "Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Avery", "Jamie",
        "Peyton", "Kendall", "Skyler", "Dakota", "Reese", "Quinn", "Rowan", "Hayden",
        "Logan", "Cameron", "Jesse", "Finley", "Adrian", "Kai", "Eden", "Emerson",
        "Elliott", "Sawyer", "Amari", "Harper", "Rory", "Parker", "River", "Sage",
        "Sam", "Charlie", "Chris", "Pat", "Drew", "Robin", "Dana", "Terry"
    ]
    last_names = [
        "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
        "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
        "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
        "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker",
        "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores"
    ]

    locations = [
        "San Francisco, CA", "New York, NY", "Austin, TX", "Seattle, WA",
        "Chicago, IL", "Boston, MA", "Denver, CO", "Miami, FL",
        "Atlanta, GA", "Los Angeles, CA"
    ]

    plans = ["Basic", "Standard", "Premium", "Enterprise"]
    plan_weights = [0.35, 0.40, 0.18, 0.07]

    plan_base_charges = {
        "Basic": (29.0, 39.0),
        "Standard": (59.0, 79.0),
        "Premium": (99.0, 139.0),
        "Enterprise": (199.0, 349.0)
    }

    payment_methods = ["Credit Card", "Bank Transfer", "PayPal", "Electronic Check"]
    payment_weights = [0.48, 0.22, 0.20, 0.10]

    contract_types = ["Month-to-Month", "One-Year", "Two-Year"]
    contract_weights = [0.52, 0.30, 0.18]

    reference_date = datetime(2024, 11, 1)

    records = []

    for i in range(1, n_samples + 1):
        cust_id = f"CUST-{10000 + i}"
        cust_name = f"{random.choice(first_names)} {random.choice(last_names)}"
        
        # Demographics
        age = int(np.clip(np.random.normal(38, 12), 18, 78))
        gender = np.random.choice(["Female", "Male", "Other"], p=[0.49, 0.48, 0.03])
        location = np.random.choice(locations)

        # Subscription details
        plan = np.random.choice(plans, p=plan_weights)
        contract = np.random.choice(contract_types, p=contract_weights)
        payment_method = np.random.choice(payment_methods, p=payment_weights)
        auto_renewal = np.random.choice(["Yes", "No"], p=[0.74, 0.26])

        # Tenure in months (skewed toward 1-36)
        if contract == "Two-Year":
            tenure_months = int(np.clip(np.random.gamma(shape=5, scale=4), 6, 48))
        elif contract == "One-Year":
            tenure_months = int(np.clip(np.random.gamma(shape=3.5, scale=3.5), 3, 36))
        else:
            tenure_months = int(np.clip(np.random.exponential(scale=10), 1, 30))

        start_date = reference_date - timedelta(days=int(tenure_months * 30.4))
        
        # Charges
        min_charge, max_charge = plan_base_charges[plan]
        monthly_charges = round(float(np.random.uniform(min_charge, max_charge)), 2)
        total_charges = round(float(monthly_charges * tenure_months * np.random.uniform(0.96, 1.04)), 2)

        # Engagement metrics
        # Contract and plan correlate with engagement
        plan_boost = {"Basic": 0.0, "Standard": 0.2, "Premium": 0.5, "Enterprise": 0.9}[plan]
        
        login_freq = int(np.clip(np.random.poisson(lam=12 + plan_boost * 6), 1, 45))
        avg_session = round(float(np.clip(np.random.normal(24 + plan_boost * 8, 10), 3.0, 75.0)), 1)
        monthly_hours = round(float(np.clip((login_freq * avg_session) / 60.0 + np.random.normal(0, 3), 1.0, 110.0)), 1)
        features_used = int(np.clip(np.random.poisson(lam=4 + plan_boost * 3), 1, 15))
        
        # Days since last activity (skewed)
        days_inactive_mean = 14 if auto_renewal == "Yes" else 28
        days_inactive = int(np.clip(np.random.exponential(scale=days_inactive_mean), 0, 95))
        last_login_date = (reference_date - timedelta(days=days_inactive)).strftime("%Y-%m-%d")

        # Support & satisfaction
        payment_failures = int(np.random.choice([0, 1, 2, 3, 4], p=[0.72, 0.16, 0.07, 0.03, 0.02]))
        support_tickets = int(np.random.poisson(lam=1.8 + (payment_failures * 0.8)))
        support_tickets = min(support_tickets, 12)
        previous_complaints = int(np.clip(np.random.poisson(lam=0.5 + (0.3 * support_tickets)), 0, 5))

        # Satisfaction score (1.0 to 5.0)
        sat_base = 4.2 - (0.35 * support_tickets) - (0.45 * payment_failures) - (0.4 * previous_complaints)
        satisfaction_score = round(float(np.clip(np.random.normal(sat_base, 0.6), 1.0, 5.0)), 1)

        # Transparent Engagement Score (0 - 100)
        score_login = min(100.0, (login_freq / 25.0) * 100.0)
        score_session = min(100.0, (avg_session / 45.0) * 100.0)
        score_hours = min(100.0, (monthly_hours / 40.0) * 100.0)
        score_features = min(100.0, (features_used / 10.0) * 100.0)
        score_recency = max(0.0, 100.0 - (days_inactive / 45.0) * 100.0)

        engagement_score = round(
            0.25 * score_login +
            0.20 * score_session +
            0.25 * score_hours +
            0.15 * score_features +
            0.15 * score_recency,
            1
        )
        engagement_score = float(np.clip(engagement_score, 0.0, 100.0))

        # Multivariate Churn Logit Model
        logit = -2.1  # calibrated SaaS baseline (~26-28% churn rate)
        # Contract effect
        if contract == "Month-to-Month":
            logit += 1.3
        elif contract == "Two-Year":
            logit -= 1.4
        else:
            logit -= 0.4

        # Auto-renewal
        if auto_renewal == "No":
            logit += 0.85

        # Engagement
        if engagement_score < 35.0:
            logit += 1.4
        elif engagement_score > 70.0:
            logit -= 1.5

        # Inactivity
        if days_inactive > 30:
            logit += 1.2
        elif days_inactive < 7:
            logit -= 0.9

        # Satisfaction & support
        if satisfaction_score <= 2.5:
            logit += 1.6
        elif satisfaction_score >= 4.2:
            logit -= 1.1

        # Payment failures & method
        if payment_failures >= 2:
            logit += 1.3
        if payment_method == "Electronic Check":
            logit += 0.55

        # High charges without high engagement
        if monthly_charges > 90 and engagement_score < 45:
            logit += 0.75

        # Tenure
        if tenure_months < 4:
            logit += 0.6
        elif tenure_months > 24:
            logit -= 1.0

        p_churn = 1.0 / (1.0 + np.exp(-logit))
        is_churn = np.random.rand() < p_churn

        if is_churn:
            churn_status = "Churned"
            # Cancellation date around tenure end or recently
            cancel_offset = max(1, int(days_inactive * 0.7))
            cancel_date = (reference_date - timedelta(days=cancel_offset)).strftime("%Y-%m-%d")
        else:
            churn_status = "Active"
            cancel_date = None

        records.append({
            "Customer_ID": cust_id,
            "Customer_Name": cust_name,
            "Age": age,
            "Gender": gender,
            "Location": location,
            "Subscription_Plan": plan,
            "Subscription_Start_Date": start_date.strftime("%Y-%m-%d"),
            "Tenure_Months": tenure_months,
            "Monthly_Charges": monthly_charges,
            "Total_Charges": total_charges,
            "Payment_Method": payment_method,
            "Contract_Type": contract,
            "Auto_Renewal": auto_renewal,
            "Last_Login_Date": last_login_date,
            "Login_Frequency": login_freq,
            "Average_Session_Duration": avg_session,
            "Monthly_Usage_Hours": monthly_hours,
            "Features_Used": features_used,
            "Days_Since_Last_Activity": days_inactive,
            "Support_Tickets": support_tickets,
            "Customer_Satisfaction_Score": satisfaction_score,
            "Payment_Failures": payment_failures,
            "Previous_Complaints": previous_complaints,
            "Engagement_Score": engagement_score,
            "Cancellation_Date": cancel_date if cancel_date else "",
            "Churn_Status": churn_status
        })

    df = pd.DataFrame(records)
    return df

def generate_monthly_history(seed: int = 42) -> pd.DataFrame:
    """
    Generates 18 months of synthetic historical metrics (MRR, churn, signups, cohorts).
    """
    np.random.seed(seed)
    months = [
        "2023-06", "2023-07", "2023-08", "2023-09", "2023-10", "2023-11",
        "2023-12", "2024-01", "2024-02", "2024-03", "2024-04", "2024-05",
        "2024-06", "2024-07", "2024-08", "2024-09", "2024-10", "2024-11"
    ]
    
    base_customers = 3200
    base_mrr = 245000.0

    history = []
    current_cust = base_customers
    current_mrr = base_mrr

    for m in months:
        new_signups = int(np.random.normal(260, 25))
        churn_count = int(np.random.normal(current_cust * 0.024, 15))
        net_cust = new_signups - churn_count
        current_cust += net_cust
        
        churn_rate = round((churn_count / (current_cust - net_cust)) * 100.0, 2)
        retention_rate = round(100.0 - churn_rate, 2)
        
        new_mrr = round(new_signups * 78.5, 2)
        expansion_mrr = round(np.random.uniform(4200, 7800), 2)
        churn_mrr = round(churn_count * 76.0, 2)
        net_mrr_change = round(new_mrr + expansion_mrr - churn_mrr, 2)
        current_mrr += net_mrr_change

        history.append({
            "Month": m,
            "Total_Customers": current_cust,
            "New_Signups": new_signups,
            "Churned_Customers": churn_count,
            "Churn_Rate": churn_rate,
            "Retention_Rate": retention_rate,
            "Starting_MRR": round(current_mrr - net_mrr_change, 2),
            "New_MRR": new_mrr,
            "Expansion_MRR": expansion_mrr,
            "Churned_MRR": churn_mrr,
            "Ending_MRR": round(current_mrr, 2),
            "Net_MRR_Growth": net_mrr_change
        })

    return pd.DataFrame(history)

if __name__ == "__main__":
    df = generate_sample_dataset()
    print(f"Generated {len(df)} rows. Churn distribution:\n{df['Churn_Status'].value_counts(normalize=True)}")
    hist = generate_monthly_history()
    print(f"Generated {len(hist)} history months.")
