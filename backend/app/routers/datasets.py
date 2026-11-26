import os
import uuid
import json
import pandas as pd
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Query
from fastapi.responses import FileResponse, JSONResponse
from typing import Optional

from backend.app.database import get_connection, log_activity
from backend.app.services.data_processor import validate_dataset, clean_and_preprocess_dataset, calculate_executive_kpis
from backend.app.services.data_generator import generate_sample_dataset, generate_monthly_history

router = APIRouter(prefix="/api/datasets", tags=["Datasets"])

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "backend", "data")
os.makedirs(DATA_DIR, exist_ok=True)

def get_dataset_df(dataset_id: str) -> pd.DataFrame:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT file_path FROM datasets WHERE id = ?", (dataset_id,))
    row = cursor.fetchone()
    conn.close()

    if not row or not os.path.exists(row["file_path"]):
        # Fallback to sample if sample requested or not found
        sample_path = os.path.join(DATA_DIR, "churniq_sample_5000.csv")
        if os.path.exists(sample_path):
            return pd.read_csv(sample_path)
        raise HTTPException(status_code=404, detail="Dataset file not found.")

    path = row["file_path"]
    if path.endswith(".csv"):
        return pd.read_csv(path)
    elif path.endswith((".xlsx", ".xls")):
        return pd.read_excel(path)
    elif path.endswith(".json"):
        return pd.read_json(path)
    else:
        return pd.read_csv(path)

@router.post("/sample")
def load_sample_dataset():
    """
    Loads or resets the realistic 5,000-record synthetic sample dataset.
    """
    sample_id = "sample-churniq-5000"
    csv_path = os.path.join(DATA_DIR, "churniq_sample_5000.csv")

    if not os.path.exists(csv_path):
        df = generate_sample_dataset(5000, seed=42)
        df.to_csv(csv_path, index=False)
    else:
        df = pd.read_csv(csv_path)

    # Validate & calculate summary
    val = validate_dataset(df)
    kpis = calculate_executive_kpis(df)
    summary_data = {"validation": val, "kpis": kpis}

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT OR REPLACE INTO datasets (id, name, filename, is_sample, row_count, col_count, file_path, summary_json)
        VALUES (?, ?, ?, 1, ?, ?, ?, ?)
    """, (
        sample_id,
        "ChurnIQ Enterprise SaaS Benchmark (5,000 Records)",
        "churniq_sample_5000.csv",
        len(df),
        len(df.columns),
        csv_path,
        json.dumps(summary_data)
    ))
    conn.commit()
    conn.close()

    log_activity("LOAD_SAMPLE_DATASET", f"Loaded sample dataset {sample_id} ({len(df)} rows)")

    return {
        "status": "success",
        "dataset_id": sample_id,
        "name": "ChurnIQ Enterprise SaaS Benchmark (5,000 Records)",
        "row_count": len(df),
        "col_count": len(df.columns),
        "is_sample": True,
        "kpis": kpis
    }

@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...), name: Optional[str] = Form(None)):
    """
    Accepts CSV, Excel (.xlsx, .xls), and JSON file uploads.
    Performs data integrity verification and keeps raw upload untouched while working on a copy.
    """
    # Max file size limit ~25MB
    content = await file.read()
    if len(content) > 25 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds maximum allowable limit (25 MB).")

    filename = file.filename
    ext = os.path.splitext(filename)[1].lower()
    if ext not in [".csv", ".xlsx", ".xls", ".json"]:
        raise HTTPException(status_code=400, detail="Unsupported file format. Please upload a CSV, Excel (.xlsx/.xls), or JSON file.")

    dataset_id = f"ds-{uuid.uuid4().hex[:8]}"
    save_path = os.path.join(DATA_DIR, f"{dataset_id}_{filename}")

    with open(save_path, "wb") as f:
        f.write(content)

    # Read dataset
    try:
        if ext == ".csv":
            df_raw = pd.read_csv(save_path)
        elif ext in [".xlsx", ".xls"]:
            df_raw = pd.read_excel(save_path)
        elif ext == ".json":
            df_raw = pd.read_json(save_path)
    except Exception as e:
        if os.path.exists(save_path): os.remove(save_path)
        raise HTTPException(status_code=400, detail=f"Failed to parse uploaded file: {str(e)}")

    # Cleaned copy for processing
    df_clean = clean_and_preprocess_dataset(df_raw)
    clean_path = os.path.join(DATA_DIR, f"{dataset_id}_cleaned.csv")
    df_clean.to_csv(clean_path, index=False)

    val = validate_dataset(df_clean)
    kpis = calculate_executive_kpis(df_clean)
    summary_data = {"validation": val, "kpis": kpis}

    display_name = name if name and name.strip() else filename

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO datasets (id, name, filename, is_sample, row_count, col_count, file_path, summary_json)
        VALUES (?, ?, ?, 0, ?, ?, ?, ?)
    """, (
        dataset_id,
        display_name,
        filename,
        len(df_clean),
        len(df_clean.columns),
        clean_path,
        json.dumps(summary_data)
    ))
    conn.commit()
    conn.close()

    log_activity("UPLOAD_DATASET", f"Uploaded dataset '{display_name}' ({len(df_clean)} rows)")

    return {
        "status": "success",
        "dataset_id": dataset_id,
        "name": display_name,
        "row_count": len(df_clean),
        "col_count": len(df_clean.columns),
        "validation": val,
        "kpis": kpis
    }

@router.get("")
def list_datasets():
    """
    Lists all available uploaded and sample datasets.
    """
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, filename, is_sample, row_count, col_count, created_at FROM datasets ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()

    datasets = [dict(r) for r in rows]

    # Auto-register sample if no datasets exist
    if not datasets:
        sample_res = load_sample_dataset()
        return [sample_res]

    return datasets

@router.get("/{dataset_id}/summary")
def get_dataset_summary(dataset_id: str):
    """
    Returns executive KPIs, column metadata, null distributions, and data validation info.
    """
    df = get_dataset_df(dataset_id)
    val = validate_dataset(df)
    kpis = calculate_executive_kpis(df)
    
    return {
        "dataset_id": dataset_id,
        "validation": val,
        "kpis": kpis,
        "preview": df.head(10).fillna("").to_dict(orient="records")
    }

@router.get("/{dataset_id}/customers")
def get_customers(
    dataset_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=5, le=100),
    search: Optional[str] = None,
    plan: Optional[str] = None,
    contract: Optional[str] = None,
    churn_status: Optional[str] = None
):
    """
    Returns paginated customer list with rich search and filtering.
    """
    df = get_dataset_df(dataset_id)

    # Filters
    if search and search.strip():
        s = search.strip().lower()
        id_match = df["Customer_ID"].astype(str).str.lower().str.contains(s) if "Customer_ID" in df.columns else False
        name_match = df["Customer_Name"].astype(str).str.lower().str.contains(s) if "Customer_Name" in df.columns else False
        df = df[id_match | name_match]

    if plan and plan.strip() and "Subscription_Plan" in df.columns:
        df = df[df["Subscription_Plan"].str.lower() == plan.strip().lower()]

    if contract and contract.strip() and "Contract_Type" in df.columns:
        df = df[df["Contract_Type"].str.lower() == contract.strip().lower()]

    if churn_status and churn_status.strip() and "Churn_Status" in df.columns:
        df = df[df["Churn_Status"].str.lower() == churn_status.strip().lower()]

    total_filtered = len(df)
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size

    customers_page = df.iloc[start_idx:end_idx].fillna("").to_dict(orient="records")

    return {
        "total": total_filtered,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total_filtered + page_size - 1) // page_size),
        "customers": customers_page
    }

@router.get("/{dataset_id}/export")
def export_dataset(dataset_id: str, format: str = Query("csv", pattern="^(csv|json|xlsx)$")):
    """
    Exports the dataset in CSV, JSON, or Excel format.
    """
    df = get_dataset_df(dataset_id)
    export_path = os.path.join(DATA_DIR, f"export_{dataset_id}.{format}")

    if format == "csv":
        df.to_csv(export_path, index=False)
        return FileResponse(export_path, filename=f"churniq_{dataset_id}.csv", media_type="text/csv")
    elif format == "json":
        df.to_json(export_path, orient="records", indent=2)
        return FileResponse(export_path, filename=f"churniq_{dataset_id}.json", media_type="application/json")
    elif format == "xlsx":
        df.to_excel(export_path, index=False)
        return FileResponse(export_path, filename=f"churniq_{dataset_id}.xlsx", media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")

@router.delete("/{dataset_id}")
def delete_dataset(dataset_id: str):
    """
    Deletes an uploaded dataset and cleans up disk storage.
    """
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT file_path, is_sample FROM datasets WHERE id = ?", (dataset_id,))
    row = cursor.fetchone()

    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Dataset not found.")

    if row["is_sample"] == 1:
        conn.close()
        raise HTTPException(status_code=400, detail="Cannot delete default system sample dataset.")

    file_path = row["file_path"]
    cursor.execute("DELETE FROM datasets WHERE id = ?", (dataset_id,))
    conn.commit()
    conn.close()

    if os.path.exists(file_path):
        try: os.remove(file_path)
        except Exception: pass

    log_activity("DELETE_DATASET", f"Deleted dataset {dataset_id}")
    return {"status": "success", "message": f"Dataset {dataset_id} deleted."}
