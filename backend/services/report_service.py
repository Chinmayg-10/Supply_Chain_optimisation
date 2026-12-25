from services.data_service import (
    load_historical_sales,
    load_forecasts,
    load_inventory,
    load_model_metrics,
    load_feature_importance,
    load_actual_vs_predicted
)

from utils.filters import filter_data
from utils.report_utils import generate_csv_response
def get_available_reports():

    return [
        {
            "name": "Historical Sales Report",
            "endpoint": "/api/reports/sales",
            "format": "CSV",
            "filterable": True
        },
        {
            "name": "Demand Forecast Report",
            "endpoint": "/api/reports/forecasts",
            "format": "CSV",
            "filterable": True
        },
        {
            "name": "Inventory Planning Report",
            "endpoint": "/api/reports/inventory",
            "format": "CSV",
            "filterable": True
        },
        {
            "name": "Model Performance Report",
            "endpoint": "/api/reports/model-performance",
            "format": "CSV",
            "filterable": False
        },
        {
            "name": "Feature Importance Report",
            "endpoint": "/api/reports/feature-importance",
            "format": "CSV",
            "filterable": False
        },
        {
            "name": "Actual vs Predicted Report",
            "endpoint": "/api/reports/comparison",
            "format": "CSV",
            "filterable": True
        }
    ]
def generate_report(
    report_type,
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None
):

    report_config = {
        "sales": {
            "loader": load_historical_sales,
            "filename": "historical_sales_report.csv",
            "filterable": True
        },
        "forecasts": {
            "loader": load_forecasts,
            "filename": "demand_forecast_report.csv",
            "filterable": True
        },
        "inventory": {
            "loader": load_inventory,
            "filename": "inventory_planning_report.csv",
            "filterable": True
        },
        "model-performance": {
            "loader": load_model_metrics,
            "filename": "model_performance_report.csv",
            "filterable": False
        },
        "feature-importance": {
            "loader": load_feature_importance,
            "filename": "feature_importance_report.csv",
            "filterable": False
        },
        "comparison": {
            "loader": load_actual_vs_predicted,
            "filename": "actual_vs_predicted_report.csv",
            "filterable": True
        }
    }

    config = report_config[report_type]

    data = config["loader"]().copy()

    if config["filterable"]:

        data = filter_data(
            data,
            store_id,
            dept_id,
            start_date,
            end_date,
            is_holiday
        )

    if "Date" in data.columns:

        data["Date"] = data["Date"].dt.strftime(
            "%Y-%m-%d"
        )

    return generate_csv_response(
        data,
        config["filename"]
    )