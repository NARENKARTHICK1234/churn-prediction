from fastapi import APIRouter, HTTPException, Query, Body
from typing import Dict, Any, Optional
from pydantic import BaseModel

from backend.app.routers.datasets import get_dataset_df
from backend.app.services.ml_pipeline import train_and_compare_models, get_latest_model_performance
from backend.app.services.predictor import predict_single_customer
from backend.app.database import log_activity, log_prediction, get_prediction_history

router = APIRouter(prefix="/api", tags=["Machine Learning"])

class PredictRequest(BaseModel):
    customer_id: Optional[str] = "CUST-PREDICT-01"
    customer_name: Optional[str] = "Demo Prospect"
    age: Optional[int] = 38
    gender: Optional[str] = "Female"
    location: Optional[str] = "San Francisco, CA"
    subscription_plan: Optional[str] = "Standard"
    tenure_months: Optional[int] = 6
    monthly_charges: Optional[float] = 65.0
    total_charges: Optional[float] = 390.0
    payment_method: Optional[str] = "Credit Card"
    contract_type: Optional[str] = "Month-to-Month"
    auto_renewal: Optional[str] = "Yes"
    login_frequency: Optional[int] = 10
    average_session_duration: Optional[float] = 18.0
    monthly_usage_hours: Optional[float] = 12.0
    features_used: Optional[int] = 3
    days_since_last_activity: Optional[int] = 14
    support_tickets: Optional[int] = 2
    customer_satisfaction_score: Optional[float] = 3.2
    payment_failures: Optional[int] = 1
    previous_complaints: Optional[int] = 1
    engagement_score: Optional[float] = 42.0
    low_threshold: Optional[float] = 30.0
    high_threshold: Optional[float] = 70.0

@router.post("/models/train")
def train_models(dataset_id: str = Query("sample-churniq-5000")):
    """
    Trains and compares Logistic Regression, Random Forest, and Gradient Boosting.
    Selects and serializes the best performing model based on F1 Score and ROC-AUC.
    """
    df = get_dataset_df(dataset_id)
    result = train_and_compare_models(df)

    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])

    log_activity(
        "TRAIN_MODELS",
        f"Trained models on {dataset_id}. Best model: {result['best_model']} (F1: {result['best_f1']})"
    )

    return result

@router.get("/models/performance")
def get_model_performance(dataset_id: Optional[str] = "sample-churniq-5000"):
    """
    Returns latest machine learning comparison, feature importances, ROC/PR curve points, and confusion matrix.
    If no model has been trained yet, automatically trains on the selected dataset!
    """
    perf = get_latest_model_performance()
    if not perf:
        df = get_dataset_df(dataset_id)
        perf = train_and_compare_models(df)

    return perf

@router.post("/predict")
def predict_churn(req: PredictRequest):
    """
    Predicts churn probability for an individual customer.
    Returns risk category, probability gauge, risk factors, and recommended interventions.
    """
    data = {
        "Customer_ID": req.customer_id,
        "Customer_Name": req.customer_name,
        "Age": req.age,
        "Gender": req.gender,
        "Location": req.location,
        "Subscription_Plan": req.subscription_plan,
        "Tenure_Months": req.tenure_months,
        "Monthly_Charges": req.monthly_charges,
        "Total_Charges": req.total_charges,
        "Payment_Method": req.payment_method,
        "Contract_Type": req.contract_type,
        "Auto_Renewal": req.auto_renewal,
        "Login_Frequency": req.login_frequency,
        "Average_Session_Duration": req.average_session_duration,
        "Monthly_Usage_Hours": req.monthly_usage_hours,
        "Features_Used": req.features_used,
        "Days_Since_Last_Activity": req.days_since_last_activity,
        "Support_Tickets": req.support_tickets,
        "Customer_Satisfaction_Score": req.customer_satisfaction_score,
        "Payment_Failures": req.payment_failures,
        "Previous_Complaints": req.previous_complaints,
        "Engagement_Score": req.engagement_score
    }

    pred = predict_single_customer(
        data,
        low_thresh=req.low_threshold or 30.0,
        high_thresh=req.high_threshold or 70.0
    )

    log_prediction(
        customer_id=req.customer_id or "Demo",
        churn_prob=pred["churn_probability"],
        risk_category=pred["risk_category"],
        model_used=pred["model_used"],
        input_data=data
    )

    return pred

@router.get("/predictions/history")
def get_prediction_logs(limit: int = 25):
    return get_prediction_history(limit)
