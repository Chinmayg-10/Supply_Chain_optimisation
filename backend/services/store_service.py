from services.data_service import (
    load_stores,
    load_historical_sales,
    load_forecasts
)


def get_all_stores():
    stores = load_stores()

    return stores.to_dict(orient="records")


def get_store_details(store_id: int):

    stores = load_stores()
    sales = load_historical_sales()
    forecasts = load_forecasts()

    store = stores[stores["Store"] == store_id]

    if store.empty:
        return None

    store_sales = sales[sales["Store"] == store_id]

    store_forecasts = forecasts[
        forecasts["Store"] == store_id
    ]

    weekly_sales = store_sales.groupby(
        "Date"
    )["Weekly_Sales"].sum()

    return {
        "store_id": store_id,

        "store_type": str(store.iloc[0]["Type"]),

        "store_size": int(store.iloc[0]["Size"]),

        "total_departments": int(
            store_sales["Dept"].nunique()
        ),

        "total_historical_sales": round(
            float(store_sales["Weekly_Sales"].sum()), 2
        ),

        "average_weekly_sales": round(
            float(weekly_sales.mean()), 2
        ) if not weekly_sales.empty else None,

        "total_forecasted_sales": round(
            float(
                store_forecasts["Predicted_Weekly_Sales"].sum()
            ), 2
        )
    }


def get_all_departments():

    sales = load_historical_sales()

    return sorted(
        sales["Dept"].unique().tolist()
    )


def get_store_departments(store_id: int):

    sales = load_historical_sales()

    store_sales = sales[sales["Store"] == store_id]

    return sorted(
        store_sales["Dept"].unique().tolist()
    )