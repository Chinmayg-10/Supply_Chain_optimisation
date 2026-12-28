import numpy as np

from services.data_service import (
    load_model_metrics,
    load_feature_importance,
    load_actual_vs_predicted
)

from utils.filters import filter_data
def get_model_metrics():

    metrics = load_model_metrics().copy()

    metrics = metrics.sort_values("WMAE")

    return metrics.round(4).to_dict(
        orient="records"
    )
def feature_category(feature):

    if feature.endswith("_Missing"):
        return "Missing Indicators"

    elif feature.startswith("Sales_Lag"):
        return "Lag Features"

    elif feature.startswith("Rolling"):
        return "Rolling Features"

    elif feature.startswith("MarkDown"):
        return "Promotional Features"

    elif feature in [
        "Year", "Month", "Week",
        "Day", "Quarter", "DayOfWeek"
    ]:
        return "Date Features"

    elif feature in [
        "CPI", "Unemployment", "Fuel_Price"
    ]:
        return "Economic Features"

    elif feature in ["Store", "Dept", "Size"] \
            or feature.startswith("Type_"):
        return "Store and Department Features"

    elif feature == "IsHoliday":
        return "Holiday Features"

    elif feature == "Temperature":
        return "Weather Features"

    else:
        return "Other Features"
def get_best_model():

    metrics = load_model_metrics()

    best_model = metrics.loc[
        metrics["WMAE"].idxmin()
    ]

    return {
        "model": str(best_model["Model"]),

        "mae": round(
            float(best_model["MAE"]), 2
        ),

        "rmse": round(
            float(best_model["RMSE"]), 2
        ),

        "r2_score": round(
            float(best_model["R2"]), 4
        ),

        "wmae": round(
            float(best_model["WMAE"]), 2
        ),

        "improvement_percentage": round(
            float(best_model["Improvement (%)"]), 2
        ),

        "selection_criteria": "Lowest WMAE"
    }
def get_feature_importance(top_n=15):

    importance = load_feature_importance().copy()

    importance = importance.sort_values(
        "Importance",
        ascending=False
    )

    return importance.head(top_n).round(6).to_dict(
        orient="records"
    )
def get_feature_categories():

    importance = load_feature_importance().copy()

    if "Category" not in importance.columns:
        importance["Category"] = (
            importance["Feature"].apply(feature_category)
        )

    categories = importance.groupby("Category").agg(
        Total_Importance=("Importance", "sum"),
        Feature_Count=("Feature", "count")
    ).reset_index()

    categories["Importance_Percentage"] = (
        categories["Total_Importance"] * 100
    )

    categories = categories.sort_values(
        "Total_Importance",
        ascending=False
    )

    return categories.round(4).to_dict(
        orient="records"
    )
def get_error_analysis(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None
):

    data = filter_data(
        load_actual_vs_predicted(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    if data.empty:
        return {
            "total_records": 0,
            "metrics": None
        }

    actual = data["Actual_Weekly_Sales"]

    predicted = data["Predicted_Weekly_Sales"]

    errors = actual - predicted

    absolute_errors = errors.abs()

    weights = np.where(
        data["IsHoliday"] == 1, 5, 1
    )

    return {
        "total_records": len(data),

        "metrics": {
            "mae": round(
                float(absolute_errors.mean()), 2
            ),

            "rmse": round(
                float(np.sqrt((errors ** 2).mean())), 2
            ),

            "wmae": round(
                float(np.average(
                    absolute_errors,
                    weights=weights
                )), 2
            ),

            "mean_forecast_bias": round(
                float(errors.mean()), 2
            ),

            "maximum_absolute_error": round(
                float(absolute_errors.max()), 2
            ),

            "error_standard_deviation": round(
                float(errors.std(ddof=0)), 2
            ),

            "overpredictions": int(
                (errors < 0).sum()
            ),

            "underpredictions": int(
                (errors > 0).sum()
            ),

            "exact_predictions": int(
                (errors == 0).sum()
            )
        }
    }