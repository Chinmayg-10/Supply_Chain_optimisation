from services.data_service import (
    load_forecasts,
    load_actual_vs_predicted
)

from utils.filters import filter_data
def get_forecast_records(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None,
    page=1,
    limit=100
):
    forecasts = filter_data(
        load_forecasts(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    forecasts = forecasts.sort_values(
        ["Date", "Store", "Dept"]
    )

    total_records = len(forecasts)

    start = (page - 1) * limit
    end = start + limit

    records = forecasts.iloc[start:end].copy()

    records["Date"] = records["Date"].dt.strftime(
        "%Y-%m-%d"
    )

    records["Predicted_Weekly_Sales"] = (
        records["Predicted_Weekly_Sales"].round(2)
    )

    return {
        "total_records": total_records,
        "page": page,
        "limit": limit,
        "total_pages": (
            total_records + limit - 1
        ) // limit,
        "data": records.to_dict(orient="records")
    }
def get_forecast_summary(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None
):
    forecasts = filter_data(
        load_forecasts(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    weekly_forecasts = forecasts.groupby(
        "Date"
    )["Predicted_Weekly_Sales"].sum()

    return {
        "total_forecasted_sales": round(
            float(
                forecasts["Predicted_Weekly_Sales"].sum()
            ), 2
        ),

        "average_weekly_forecast": round(
            float(weekly_forecasts.mean()), 2
        ) if not weekly_forecasts.empty else 0,

        "highest_weekly_forecast": round(
            float(weekly_forecasts.max()), 2
        ) if not weekly_forecasts.empty else 0,

        "lowest_weekly_forecast": round(
            float(weekly_forecasts.min()), 2
        ) if not weekly_forecasts.empty else 0,

        "total_stores": int(
            forecasts["Store"].nunique()
        ),

        "total_departments": int(
            forecasts["Dept"].nunique()
        ),

        "forecast_weeks": int(
            forecasts["Date"].nunique()
        ),

        "total_predictions": len(forecasts),

        "forecast_start": (
            forecasts["Date"].min().strftime("%Y-%m-%d")
            if not forecasts.empty else None
        ),

        "forecast_end": (
            forecasts["Date"].max().strftime("%Y-%m-%d")
            if not forecasts.empty else None
        )
    }
def get_forecast_trend(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None,
    frequency="weekly"
):
    forecasts = filter_data(
        load_forecasts(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    if frequency == "monthly":

        forecasts["Period"] = (
            forecasts["Date"].dt.to_period("M").astype(str)
        )

    else:

        forecasts["Period"] = (
            forecasts["Date"].dt.strftime("%Y-%m-%d")
        )

    trend = forecasts.groupby("Period").agg(
        Predicted_Sales=("Predicted_Weekly_Sales", "sum")
    ).reset_index()

    trend["Predicted_Sales"] = (
        trend["Predicted_Sales"].round(2)
    )

    return trend.to_dict(orient="records")
def get_forecast_comparison(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None
):
    comparison = filter_data(
        load_actual_vs_predicted(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    comparison = comparison.groupby("Date").agg(
        Actual_Sales=("Actual_Weekly_Sales", "sum"),

        Random_Forest=("Predicted_Weekly_Sales", "sum"),

        Naive_Forecast=("Naive_Prediction", "sum"),

        XGBoost=("XGB_Prediction", "sum")

    ).reset_index()

    comparison["Date"] = (
        comparison["Date"].dt.strftime("%Y-%m-%d")
    )

    comparison = comparison.round(2)

    return comparison.to_dict(orient="records")