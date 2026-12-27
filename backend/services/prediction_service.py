import pandas as pd

from services.model_service import (
    load_model_artifacts
)

from utils.preprocessing import (
    prepare_prediction_input
)


def generate_prediction(params):

    artifacts = load_model_artifacts()

    model = artifacts["model"]

    history = artifacts["sales_history"]

    prediction_date = pd.Timestamp(params.date)

    last_history_date = pd.to_datetime(
        history["Date"]
    ).max()

    expected_date = (
        last_history_date
        + pd.Timedelta(weeks=1)
    )

    if prediction_date != expected_date:

        raise ValueError(
            "This endpoint supports one-week-ahead "
            f"prediction only. Select {expected_date.date()}."
        )

    valid_department = (
        (history["Store"] == params.store_id)
        & (history["Dept"] == params.dept_id)
    ).any()

    if not valid_department:

        raise ValueError(
            "Department not found in store history"
        )

    X = prepare_prediction_input(
        params,
        artifacts
    )

    prediction = float(model.predict(X)[0])

    average_unit_price = float(
    artifacts.get("inventory_parameters", {})
    .get("average_unit_price", 20)
)

    estimated_demand = (
        max(0, prediction)
        / average_unit_price
    )

    return {
        "store_id": params.store_id,

        "dept_id": params.dept_id,

        "date": str(params.date),

        "model": type(model).__name__,

        "predicted_weekly_sales": round(
            prediction, 2
        ),

        "estimated_weekly_demand": round(
            estimated_demand, 2
        ),

        "assumed_unit_price": average_unit_price,

        "is_holiday": params.is_holiday
    }