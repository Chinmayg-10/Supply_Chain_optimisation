from datetime import date
from typing import Literal

from fastapi import APIRouter, Query

from routes.sales import validate_dates

from services.forecast_service import (
    get_forecast_records,
    get_forecast_summary,
    get_forecast_trend,
    get_forecast_comparison
)

router = APIRouter(
    prefix="/api/forecasts",
    tags=["Demand Forecasting"]
)


@router.get("")
def forecast_records(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(100, ge=1, le=1000)
):
    validate_dates(start_date, end_date)

    return get_forecast_records(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday,
        page,
        limit
    )


@router.get("/summary")
def forecast_summary(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None
):
    validate_dates(start_date, end_date)

    return get_forecast_summary(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )


@router.get("/trend")
def forecast_trend(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None,
    frequency: Literal["weekly", "monthly"] = "weekly"
):
    validate_dates(start_date, end_date)

    return get_forecast_trend(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday,
        frequency
    )


@router.get("/comparison")
def forecast_comparison(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None
):
    validate_dates(start_date, end_date)

    return get_forecast_comparison(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )