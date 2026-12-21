from services.data_service import load_historical_sales
from utils.filters import filter_data


def get_sales_records(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None,
    page=1,
    limit=100
):
    sales = filter_data(
        load_historical_sales(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    sales = sales.sort_values(
        ["Date", "Store", "Dept"],
        ascending=[False, True, True]
    )

    total_records = len(sales)

    start = (page - 1) * limit
    end = start + limit

    records = sales.iloc[start:end].copy()

    records["Date"] = records["Date"].dt.strftime(
        "%Y-%m-%d"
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
def get_sales_summary(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None
):
    sales = filter_data(
        load_historical_sales(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    weekly_sales = sales.groupby(
        "Date"
    )["Weekly_Sales"].sum()

    return {
        "total_sales": round(
            float(sales["Weekly_Sales"].sum()), 2
        ),

        "average_weekly_sales": round(
            float(weekly_sales.mean()), 2
        ) if not weekly_sales.empty else 0,

        "highest_weekly_sales": round(
            float(weekly_sales.max()), 2
        ) if not weekly_sales.empty else 0,

        "lowest_weekly_sales": round(
            float(weekly_sales.min()), 2
        ) if not weekly_sales.empty else 0,

        "total_stores": int(sales["Store"].nunique()),

        "total_departments": int(sales["Dept"].nunique()),

        "total_weeks": int(sales["Date"].nunique()),

        "total_records": len(sales)
    }
def get_sales_trend(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None,
    frequency="weekly"
):
    sales = filter_data(
        load_historical_sales(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    if frequency == "monthly":

        sales["Period"] = (
            sales["Date"].dt.to_period("M").astype(str)
        )

    elif frequency == "yearly":

        sales["Period"] = (
            sales["Date"].dt.year.astype(str)
        )

    else:

        sales["Period"] = (
            sales["Date"].dt.strftime("%Y-%m-%d")
        )

    trend = sales.groupby("Period").agg(
        Total_Sales=("Weekly_Sales", "sum")
    ).reset_index()

    trend["Total_Sales"] = trend["Total_Sales"].round(2)

    return trend.to_dict(orient="records")