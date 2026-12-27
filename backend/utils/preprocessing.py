import pandas as pd
import numpy as np

from services.data_service import load_stores
def create_basic_features(params, artifacts):

    stores = load_stores()

    store = stores[
        stores["Store"] == params.store_id
    ]

    if store.empty:
        raise ValueError("Invalid store ID")

    store = store.iloc[0]

    prediction_date = pd.Timestamp(params.date)

    data = {
        "Store": params.store_id,
        "Dept": params.dept_id,
        "Date": prediction_date,
        "IsHoliday": int(params.is_holiday),

        "Type": store["Type"],
        "Size": store["Size"],

        "Temperature": params.temperature,
        "Fuel_Price": params.fuel_price,

        "CPI": params.cpi,
        "Unemployment": params.unemployment,

        "MarkDown1": params.markdown1,
        "MarkDown2": params.markdown2,
        "MarkDown3": params.markdown3,
        "MarkDown4": params.markdown4,
        "MarkDown5": params.markdown5
    }

    df = pd.DataFrame([data])

    df["Year"] = df["Date"].dt.year

    df["Month"] = df["Date"].dt.month

    df["Week"] = (
        df["Date"].dt.isocalendar().week.astype(int)
    )

    df["Day"] = df["Date"].dt.day

    df["Quarter"] = df["Date"].dt.quarter

    return df
def preprocess_basic_features(df, artifacts):

    df = df.copy()

    markdown_cols = [
        "MarkDown1",
        "MarkDown2",
        "MarkDown3",
        "MarkDown4",
        "MarkDown5"
    ]

    for col in markdown_cols:

        df[col] = pd.to_numeric(df[col])

        df[col + "_Missing"] = (
            df[col].isna().astype(int)
        )

        df[col] = df[col].fillna(0)

    economic_cols = [
        "CPI",
        "Unemployment"
    ]

    for col in economic_cols:

        df[col] = pd.to_numeric(df[col])

        df[col] = df[col].fillna(
            artifacts["economic_medians"][col]
        )

    encoder = artifacts["encoder"]

    encoded = encoder.transform(df[["Type"]])

    encoded_df = pd.DataFrame(
        encoded,
        columns=encoder.get_feature_names_out(
            ["Type"]
        ),
        index=df.index
    )

    df = df.drop(columns=["Type"])

    df = pd.concat(
        [df, encoded_df],
        axis=1
    )

    return df
def create_historical_features(df, artifacts):

    df = df.copy()

    history = artifacts["sales_history"].copy()

    history["Date"] = pd.to_datetime(
        history["Date"]
    )

    store_id = df.iloc[0]["Store"]
    dept_id = df.iloc[0]["Dept"]
    prediction_date = df.iloc[0]["Date"]

    history = history[
        (history["Store"] == store_id)
        & (history["Dept"] == dept_id)
        & (history["Date"] < prediction_date)
    ]

    sales = history.set_index("Date")[
        "Weekly_Sales"
    ]

    lags = [1, 2, 4, 12, 52]

    for lag in lags:

        lag_date = (
            prediction_date
            - pd.Timedelta(weeks=lag)
        )

        df[f"Sales_Lag_{lag}"] = sales.get(
            lag_date,
            np.nan
        )

    for window in [4, 8, 12]:

        dates = [
            prediction_date - pd.Timedelta(weeks=i)
            for i in range(1, window + 1)
        ]

        past_sales = sales.reindex(dates)

        df[f"Rolling_Mean_{window}"] = (
            past_sales.mean()
        )

        df[f"Rolling_Count_{window}"] = (
            past_sales.count()
        )

        if window == 4:

            df["Rolling_Std_4"] = (
                past_sales.std()
            )

    return df
def impute_historical_features(df, artifacts):

    df = df.copy()

    historical_cols = artifacts["historical_cols"]

    store_dept_medians = artifacts[
        "store_dept_medians"
    ]

    dept_medians = artifacts["dept_medians"]

    global_medians = artifacts["global_medians"]

    group_index = pd.MultiIndex.from_frame(
        df[["Store", "Dept"]]
    )

    for col in historical_cols:

        df[col + "_Missing"] = (
            df[col].isna().astype(int)
        )

        group_values = (
            store_dept_medians[col]
            .reindex(group_index)
            .to_numpy()
        )

        df[col] = df[col].fillna(
            pd.Series(
                group_values,
                index=df.index
            )
        )

        df[col] = df[col].fillna(
            df["Dept"].map(dept_medians[col])
        )

        df[col] = df[col].fillna(
            global_medians[col]
        )

    return df
def prepare_prediction_input(params, artifacts):

    df = create_basic_features(
        params,
        artifacts
    )

    df = preprocess_basic_features(
        df,
        artifacts
    )

    df = create_historical_features(
        df,
        artifacts
    )

    df = impute_historical_features(
        df,
        artifacts
    )

    feature_cols = artifacts["feature_cols"]

    missing_cols = [
        col for col in feature_cols
        if col not in df.columns
    ]

    if missing_cols:
        raise ValueError(
            f"Missing model features: {missing_cols}"
        )

    X = df[feature_cols]

    if X.isna().any().any():
        raise ValueError(
            "Missing values remain after preprocessing"
        )

    return X