import pandas as pd


def filter_data(
    df,
    store_id=None,
    dept_id=None,
    start_date=None,
    end_date=None,
    is_holiday=None
):
    df = df.copy()

    if store_id is not None:
        df = df[df["Store"] == store_id]

    if dept_id is not None:
        df = df[df["Dept"] == dept_id]

    if start_date is not None:
        df = df[df["Date"] >= pd.Timestamp(start_date)]

    if end_date is not None:
        df = df[df["Date"] <= pd.Timestamp(end_date)]

    if is_holiday is not None:
        df = df[df["IsHoliday"] == is_holiday]

    return df