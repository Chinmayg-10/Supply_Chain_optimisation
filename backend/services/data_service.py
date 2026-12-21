import pandas as pd
from functools import lru_cache

from utils.config import DATASETS_DIR, OUTPUTS_DIR


@lru_cache(maxsize=1)
def load_historical_sales():
    return pd.read_csv(
        DATASETS_DIR / "train.csv",
        parse_dates=["Date"]
    )


@lru_cache(maxsize=1)
def load_stores():
    return pd.read_csv(DATASETS_DIR / "stores.csv")


@lru_cache(maxsize=1)
def load_forecasts():
    return pd.read_csv(
        OUTPUTS_DIR / "demand_forecasts.csv",
        parse_dates=["Date"]
    )


@lru_cache(maxsize=1)
def load_inventory():
    return pd.read_csv(
        OUTPUTS_DIR / "inventory_recommendations.csv",
        parse_dates=["Date"]
    )


@lru_cache(maxsize=1)
def load_model_metrics():
    return pd.read_csv(
        OUTPUTS_DIR / "model_comparison.csv"
    )


@lru_cache(maxsize=1)
def load_actual_vs_predicted():
    return pd.read_csv(
        OUTPUTS_DIR / "actual_vs_predicted.csv",
        parse_dates=["Date"]
    )


@lru_cache(maxsize=1)
def load_feature_importance():
    return pd.read_csv(
        OUTPUTS_DIR / "feature_importance.csv"
    )