import pandas as pd
from backend.app.services.ml_pipeline import train_and_compare_models
from backend.app.services.predictor import predict_single_customer

df = pd.read_csv('backend/data/churniq_sample_5000.csv')
print(f"Training models on {len(df)} sample records...")
results = train_and_compare_models(df)
print(f"Best Model Selected: {results['best_model']} with F1: {results['best_f1']}")
for m in results['comparison']:
    print(f" - {m['model_name']}: Accuracy={m['accuracy']}, Precision={m['precision']}, Recall={m['recall']}, F1={m['f1_score']}, ROC-AUC={m['roc_auc']}")

test_pred = predict_single_customer({
    'Tenure_Months': 2,
    'Monthly_Charges': 120.0,
    'Contract_Type': 'Month-to-Month',
    'Auto_Renewal': 'No',
    'Engagement_Score': 20.0,
    'Days_Since_Last_Activity': 40,
    'Customer_Satisfaction_Score': 1.5,
    'Payment_Failures': 2
})
print(f"Single Prediction Test -> Prob: {test_pred['churn_probability']}%, Tier: {test_pred['risk_category']}, Factors: {len(test_pred['contributing_factors'])}")
