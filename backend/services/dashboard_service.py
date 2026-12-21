from services.data_service import (
    load_historical_sales,
    load_stores,
    load_forecasts,
    load_inventory,
    load_model_metrics
)


def get_dashboard_summary():

    sales = load_historical_sales()
    stores = load_stores()
    forecasts = load_forecasts()
    inventory = load_inventory()
    metrics = load_model_metrics()

    best_model = metrics.loc[metrics["WMAE"].idxmin()]

    weekly_sales = sales.groupby("Date")["Weekly_Sales"].sum()

    return {
        "total_stores": int(stores["Store"].nunique()),

        "total_departments": int(sales["Dept"].nunique()),

        "total_historical_sales": round(
            float(sales["Weekly_Sales"].sum()), 2
        ),

        "total_forecasted_sales": round(
            float(forecasts["Predicted_Weekly_Sales"].sum()), 2
        ),

        "average_weekly_sales": round(
            float(weekly_sales.mean()), 2
        ),

        "total_forecasts": len(forecasts),

        "best_model": str(best_model["Model"]),

        "r2_score": round(float(best_model["R2"]), 4),

        "wmae": round(float(best_model["WMAE"]), 2),

        "error_reduction": round(
            float(best_model["Improvement (%)"]), 2
        ),

        "average_safety_stock": round(
            float(inventory["Safety_Stock"].mean()), 2
        )
    }