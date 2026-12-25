import numpy as np
from statistics import NormalDist

from services.data_service import load_inventory
from utils.filters import filter_data
def get_inventory_records(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None,
    page=1,
    limit=100
):
    inventory = filter_data(
        load_inventory(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    inventory = inventory.sort_values(
        ["Date", "Store", "Dept"]
    )

    total_records = len(inventory)

    start = (page - 1) * limit
    end = start + limit

    records = inventory.iloc[start:end].copy()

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
        "data": records.round(2).to_dict(
            orient="records"
        )
    }
def get_inventory_summary(
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None
):
    inventory = filter_data(
        load_inventory(),
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )

    def safe_mean(column):
        if inventory.empty:
            return 0

        return round(
            float(inventory[column].mean()), 2
        )

    return {
        "total_estimated_demand": round(
            float(
                inventory["Estimated_Weekly_Demand"].sum()
            ), 2
        ),

        "average_safety_stock": safe_mean(
            "Safety_Stock"
        ),

        "average_reorder_point": safe_mean(
            "Reorder_Point"
        ),

        "average_target_inventory": safe_mean(
            "Target_Inventory"
        ),

        "total_stores": int(
            inventory["Store"].nunique()
        ),

        "total_departments": int(
            inventory["Dept"].nunique()
        ),

        "total_recommendations": len(inventory)
    }
def get_inventory_parameters():

    return {
        "average_unit_price": 20,
        "lead_time_weeks": 2,
        "service_level": 0.95,
        "review_period_weeks": 1
    }
def simulate_inventory(params):

    inventory = filter_data(
        load_inventory(),
        store_id=params.store_id,
        dept_id=params.dept_id
    )

    z_score = NormalDist().inv_cdf(
        params.service_level
    )

    inventory["Estimated_Weekly_Demand"] = (
        inventory["Predicted_Weekly_Sales"]
        .clip(lower=0)
        / params.average_unit_price
    )

    inventory["Demand_Error_Std"] = (
        inventory["Forecast_Error_Std"]
        / params.average_unit_price
    )

    inventory["Safety_Stock"] = np.ceil(
        z_score
        * inventory["Demand_Error_Std"]
        * np.sqrt(params.lead_time_weeks)
    )

    inventory["Reorder_Point"] = np.ceil(
        inventory["Estimated_Weekly_Demand"]
        * params.lead_time_weeks
        + inventory["Safety_Stock"]
    )

    protection_period = (
        params.lead_time_weeks
        + params.review_period_weeks
    )

    inventory["Target_Inventory"] = np.ceil(
        inventory["Estimated_Weekly_Demand"]
        * protection_period
        + z_score
        * inventory["Demand_Error_Std"]
        * np.sqrt(protection_period)
    )

    def safe_mean(column):
        if inventory.empty:
            return 0

        return round(
            float(inventory[column].mean()), 2
        )

    inventory = inventory.sort_values(
        ["Date", "Store", "Dept"]
    )

    records = inventory.head(100).copy()

    records["Date"] = records["Date"].dt.strftime(
        "%Y-%m-%d"
    )

    return {
        "parameters": params.model_dump(),

        "z_score": round(z_score, 4),

        "total_recommendations": len(inventory),

        "summary": {
            "average_safety_stock": safe_mean(
                "Safety_Stock"
            ),

            "average_reorder_point": safe_mean(
                "Reorder_Point"
            ),

            "average_target_inventory": safe_mean(
                "Target_Inventory"
            )
        },

        "data": records.round(2).to_dict(
            orient="records"
        )
    }