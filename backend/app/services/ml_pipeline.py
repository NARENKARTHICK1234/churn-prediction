import os
import pandas as pd
import numpy as np
import joblib
from typing import Dict, Any, List, Tuple, Optional
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, roc_curve, precision_recall_curve, auc, confusion_matrix
)

MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "saved_models")
os.makedirs(MODEL_DIR, exist_ok=True)

# Strict Leakage Prevention list:
# Post-cancellation columns and unique identifiers MUST NOT be used for predictions!
EXCLUDE_COLUMNS = [
    "Customer_ID", "Customer_Name", "Cancellation_Date", "Churn_Status",
    "is_churned_num", "Segment", "Cluster", "tenure_bucket", "charge_bucket"
]

def train_and_compare_models(df: pd.DataFrame, test_size: float = 0.2, random_state: int = 42) -> Dict[str, Any]:
    """
    Trains and compares Logistic Regression, Random Forest, and Gradient Boosting.
    Implements strict leakage prevention, stratified train-test split, class weighting,
    evaluates comprehensive metrics (Accuracy, Precision, Recall, F1, ROC-AUC, PR-AUC, Confusion Matrix),
    extracts feature importances, computes interactive ROC & PR curves, and saves the best model via Joblib.
    """
    if "Churn_Status" not in df.columns or len(df) < 50:
        return {"error": "Dataset must contain at least 50 records and a Churn_Status column."}

    df_model = df.copy()
    
    # Target variable
    y = (df_model["Churn_Status"] == "Churned").astype(int).values

    # Check class distribution
    if len(np.unique(y)) < 2:
        return {"error": "Dataset contains only one class in Churn_Status. Both Churned and Active instances are required."}

    # Features selection (Strictly excluding leakage columns)
    feature_cols = [c for c in df_model.columns if c not in EXCLUDE_COLUMNS]

    # Differentiate categorical vs numerical features
    num_cols = []
    cat_cols = []
    for c in feature_cols:
        if pd.api.types.is_numeric_dtype(df_model[c]):
            num_cols.append(c)
        else:
            cat_cols.append(c)

    # Ensure categorical columns are pure strings and numerical are floats
    for c in cat_cols:
        df_model[c] = df_model[c].fillna("Unknown").astype(str)
    for c in num_cols:
        df_model[c] = pd.to_numeric(df_model[c], errors="coerce").fillna(0.0)

    X = df_model[feature_cols]

    # Stratified Train-Test Split (80/20)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=y
    )

    # Preprocessing pipelines
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", Pipeline([
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler())
            ]), num_cols),
            ("cat", Pipeline([
                ("imputer", SimpleImputer(strategy="constant", fill_value="Unknown")),
                ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False))
            ]), cat_cols)
        ]
    )

    models_defs = {
        "Logistic Regression": LogisticRegression(max_iter=1000, class_weight="balanced", random_state=random_state),
        "Random Forest": RandomForestClassifier(n_estimators=100, max_depth=12, class_weight="balanced", random_state=random_state),
        "Gradient Boosting": GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, max_depth=5, random_state=random_state)
    }

    comparison_results = []
    fitted_pipelines = {}
    roc_curves_data = {}
    pr_curves_data = {}
    best_model_name = None
    best_f1 = -1.0

    for name, clf in models_defs.items():
        pipeline = Pipeline(steps=[
            ("preprocessor", preprocessor),
            ("classifier", clf)
        ])

        pipeline.fit(X_train, y_train)
        fitted_pipelines[name] = pipeline

        # Predictions
        y_pred = pipeline.predict(X_test)
        y_prob = pipeline.predict_proba(X_test)[:, 1]

        # Evaluation metrics
        acc = round(float(accuracy_score(y_test, y_pred)), 4)
        prec = round(float(precision_score(y_test, y_pred, zero_division=0)), 4)
        rec = round(float(recall_score(y_test, y_pred, zero_division=0)), 4)
        f1 = round(float(f1_score(y_test, y_pred, zero_division=0)), 4)
        roc_auc = round(float(roc_auc_score(y_test, y_prob)), 4)

        # Precision-Recall AUC
        precisions, recalls, pr_thresholds = precision_recall_curve(y_test, y_prob)
        pr_auc = round(float(auc(recalls, precisions)), 4)

        # Confusion matrix
        cm = confusion_matrix(y_test, y_pred)
        cm_dict = {
            "true_negative": int(cm[0, 0]),
            "false_positive": int(cm[0, 1]),
            "false_negative": int(cm[1, 0]),
            "true_positive": int(cm[1, 1])
        }

        # ROC Curve sample points for UI rendering (downsampled for performance)
        fpr, tpr, roc_thresh = roc_curve(y_test, y_prob)
        step = max(1, len(fpr) // 30)
        roc_pts = [{"fpr": round(float(fpr[i]), 3), "tpr": round(float(tpr[i]), 3)} for i in range(0, len(fpr), step)]
        if roc_pts[-1]["fpr"] != 1.0:
            roc_pts.append({"fpr": 1.0, "tpr": 1.0})
        roc_curves_data[name] = roc_pts

        # PR Curve sample points
        pr_step = max(1, len(recalls) // 30)
        pr_pts = [{"recall": round(float(recalls[i]), 3), "precision": round(float(precisions[i]), 3)} for i in range(0, len(recalls), pr_step)]
        pr_curves_data[name] = pr_pts

        comparison_results.append({
            "model_name": name,
            "accuracy": acc,
            "precision": prec,
            "recall": rec,
            "f1_score": f1,
            "roc_auc": roc_auc,
            "pr_auc": pr_auc,
            "confusion_matrix": cm_dict
        })

        if f1 > best_f1:
            best_f1 = f1
            best_model_name = name

    # Feature importances from best tree model (or Random Forest)
    feat_importances = []
    try:
        rf_pipe = fitted_pipelines.get("Random Forest")
        if rf_pipe:
            clf_rf = rf_pipe.named_steps["classifier"]
            prep = rf_pipe.named_steps["preprocessor"]
            
            # Get feature names after one-hot encoding
            num_names = num_cols
            cat_names = []
            if cat_cols:
                onehot = prep.named_transformers_["cat"].named_steps["onehot"]
                cat_names = list(onehot.get_feature_names_out(cat_cols))
            all_names = num_names + cat_names

            importances = clf_rf.feature_importances_
            feat_list = []
            for n, imp in zip(all_names, importances):
                feat_list.append({"feature": n.replace("_", " "), "importance": round(float(imp), 4)})
            feat_importances = sorted(feat_list, key=lambda x: x["importance"], reverse=True)[:12]
    except Exception as e:
        feat_importances = []

    # Save best model to disk
    best_pipe = fitted_pipelines[best_model_name]
    best_model_path = os.path.join(MODEL_DIR, "best_churn_model.joblib")
    joblib.dump({
        "pipeline": best_pipe,
        "feature_cols": feature_cols,
        "num_cols": num_cols,
        "cat_cols": cat_cols,
        "best_model_name": best_model_name,
        "best_f1": best_f1
    }, best_model_path)

    # Save feature names metadata
    metadata = {
        "best_model": best_model_name,
        "best_f1": best_f1,
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "features_count": len(feature_cols),
        "comparison": comparison_results,
        "feature_importances": feat_importances,
        "roc_curves": roc_curves_data,
        "pr_curves": pr_curves_data
    }

    metadata_path = os.path.join(MODEL_DIR, "model_metadata.joblib")
    joblib.dump(metadata, metadata_path)

    return metadata

def get_latest_model_performance() -> Optional[Dict[str, Any]]:
    """
    Loads saved model performance metadata if available.
    """
    metadata_path = os.path.join(MODEL_DIR, "model_metadata.joblib")
    if os.path.exists(metadata_path):
        return joblib.load(metadata_path)
    return None
